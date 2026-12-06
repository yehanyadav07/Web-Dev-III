const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');
const uploadResume = require('../middleware/upload');

const router = express.Router();

/**
 * Compute skill match percentage between seeker skills and job required skills.
 */
const calculateMatchScore = (seekerSkills = [], jobSkills = []) => {
  if (!jobSkills.length) return 100;
  if (!seekerSkills.length) return 0;
  const normalizedSeeker = new Set(seekerSkills.map((s) => s.toLowerCase().trim()));
  const matched = jobSkills.filter((s) => normalizedSeeker.has(s.toLowerCase().trim()));
  return Math.round((matched.length / jobSkills.length) * 100);
};

// @route   POST /api/applications/:jobId
// @desc    Apply for a job with uploaded resume (or profile default resume)
// @access  Private (Seeker)
router.post(
  '/:jobId',
  protect,
  authorize('seeker'),
  uploadResume.single('resume'),
  async (req, res, next) => {
    try {
      const job = await Job.findById(req.params.jobId);
      if (!job) return res.status(404).json({ message: 'Job not found.' });

      if (job.status !== 'open') {
        return res.status(400).json({ message: 'This job is no longer accepting applications.' });
      }

      const existing = await Application.findOne({ job: job._id, applicant: req.user._id });
      if (existing) {
        return res.status(409).json({ message: 'You have already applied for this job.' });
      }

      const resumeUrl = req.file
        ? `/uploads/${req.file.filename}`
        : req.user.defaultResumeUrl || '';

      if (!resumeUrl) {
        return res.status(400).json({
          message: 'Please upload a resume (PDF, DOC, or DOCX) to apply.',
        });
      }

      const resumeOriginalName = req.file
        ? req.file.originalname
        : 'Profile_Resume.pdf';

      const matchScore = calculateMatchScore(req.user.skills, job.skills);

      const application = await Application.create({
        job: job._id,
        applicant: req.user._id,
        recruiter: job.recruiter,
        resumeUrl,
        resumeOriginalName,
        coverLetter: (req.body.coverLetter || '').trim(),
        matchScore,
      });

      await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

      res.status(201).json({
        message: 'Application submitted successfully!',
        application,
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/applications/my
// @desc    Get all applications submitted by the logged-in seeker
// @access  Private (Seeker)
router.get('/my', protect, authorize('seeker'), async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location jobType workMode salaryMin salaryMax status')
      .sort({ createdAt: -1 });

    res.json({ applications });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/applications/stats
// @desc    Get dashboard analytics for logged-in recruiter or seeker
// @access  Private
router.get('/stats', protect, async (req, res, next) => {
  try {
    if (req.user.role === 'recruiter') {
      const [jobs, applications] = await Promise.all([
        Job.find({ recruiter: req.user._id }),
        Application.find({ recruiter: req.user._id }),
      ]);

      const statusBreakdown = applications.reduce((acc, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, {});

      return res.json({
        totalJobs: jobs.length,
        openJobs: jobs.filter((j) => j.status === 'open').length,
        totalViews: jobs.reduce((sum, j) => sum + (j.viewsCount || 0), 0),
        totalApplications: applications.length,
        statusBreakdown,
      });
    }

    const applications = await Application.find({ applicant: req.user._id });
    const statusBreakdown = applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      totalApplications: applications.length,
      savedJobsCount: req.user.savedJobs?.length || 0,
      statusBreakdown,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get all applicants for a specific job (Recruiter owner only)
// @access  Private (Recruiter)
router.get('/job/:jobId', protect, authorize('recruiter'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view applicants for this job.' });
    }

    const applications = await Application.find({ job: job._id })
      .populate('applicant', 'name email headline skills experienceYears location portfolioUrl')
      .sort({ matchScore: -1, createdAt: -1 });

    res.json({ job, applications });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/applications/:id/status
// @desc    Update application status, recruiter note, and optional interview date
// @access  Private (Recruiter)
router.patch('/:id/status', protect, authorize('recruiter'), async (req, res, next) => {
  try {
    const { status, recruiterNote, interviewDate } = req.body;
    const validStatuses = [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Rejected',
      'Hired',
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found.' });

    if (application.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application.' });
    }

    if (status) application.status = status;
    if (recruiterNote !== undefined) application.recruiterNote = recruiterNote.trim();
    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate ? new Date(interviewDate) : null;
    }

    await application.save();
    res.json({ message: 'Application status updated.', application });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
