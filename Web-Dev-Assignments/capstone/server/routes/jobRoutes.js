const express = require('express');
const { body } = require('express-validator');
const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');
const handleValidationErrors = require('../middleware/validate');

const router = express.Router();

// Helper to normalize comma-separated strings or arrays into clean string arrays
const parseList = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((item) => String(item).trim()).filter(Boolean);
  return String(val)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

// @route   GET /api/jobs
// @desc    Search, filter, and list open jobs (public)
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const {
      keyword,
      location,
      jobType,
      workMode,
      experienceLevel,
      minSalary,
      status = 'open',
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    if (keyword && keyword.trim()) {
      const regex = new RegExp(keyword.trim(), 'i');
      query.$or = [
        { title: regex },
        { company: regex },
        { description: regex },
        { skills: regex },
      ];
    }

    if (location && location.trim()) {
      query.location = new RegExp(location.trim(), 'i');
    }
    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }
    if (workMode && workMode !== 'All') {
      query.workMode = workMode;
    }
    if (experienceLevel && experienceLevel !== 'All') {
      query.experienceLevel = experienceLevel;
    }
    if (minSalary && Number(minSalary) > 0) {
      query.salaryMax = { $gte: Number(minSalary) };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('recruiter', 'name companyName companyWebsite location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(query),
    ]);

    res.json({
      jobs,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/my-jobs
// @desc    Get jobs posted by the logged-in recruiter
// @access  Private (Recruiter)
router.get('/my-jobs', protect, authorize('recruiter'), async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/saved
// @desc    Get saved/bookmarked jobs for the logged-in seeker
// @access  Private (Seeker)
router.get('/saved', protect, authorize('seeker'), async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedJobs',
      populate: { path: 'recruiter', select: 'name companyName' },
    });
    res.json({ jobs: user.savedJobs || [] });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/jobs/:id
// @desc    Get single job details (increments viewsCount)
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate('recruiter', 'name companyName companyWebsite companyDescription location');

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    res.json({ job });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private (Recruiter)
router.post(
  '/',
  protect,
  authorize('recruiter'),
  [
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('description').trim().notEmpty().withMessage('Job description is required'),
    handleValidationErrors,
  ],
  async (req, res, next) => {
    try {
      const {
        title,
        company,
        location,
        jobType,
        workMode,
        experienceLevel,
        salaryMin,
        salaryMax,
        description,
        requirements,
        skills,
      } = req.body;

      const job = await Job.create({
        title: title.trim(),
        company: (company && company.trim()) || req.user.companyName || 'Company',
        location: location.trim(),
        jobType: jobType || 'Full-time',
        workMode: workMode || 'Hybrid',
        experienceLevel: experienceLevel || 'Fresher',
        salaryMin: Number(salaryMin) || 0,
        salaryMax: Number(salaryMax) || 0,
        description: description.trim(),
        requirements: parseList(requirements),
        skills: parseList(skills),
        recruiter: req.user._id,
      });

      res.status(201).json({ message: 'Job posted successfully.', job });
    } catch (error) {
      next(error);
    }
  }
);

// @route   PUT /api/jobs/:id
// @desc    Update a job posting
// @access  Private (Recruiter - owner only)
router.put('/:id', protect, authorize('recruiter'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this job.' });
    }

    const updatableFields = [
      'title',
      'company',
      'location',
      'jobType',
      'workMode',
      'experienceLevel',
      'description',
      'status',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    if (req.body.salaryMin !== undefined) job.salaryMin = Number(req.body.salaryMin) || 0;
    if (req.body.salaryMax !== undefined) job.salaryMax = Number(req.body.salaryMax) || 0;
    if (req.body.requirements !== undefined) job.requirements = parseList(req.body.requirements);
    if (req.body.skills !== undefined) job.skills = parseList(req.body.skills);

    await job.save();
    res.json({ message: 'Job updated successfully.', job });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job posting and its associated applications
// @access  Private (Recruiter - owner only)
router.delete('/:id', protect, authorize('recruiter'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job.' });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.json({ message: 'Job and associated applications deleted.' });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/jobs/:id/save
// @desc    Toggle save/bookmark on a job for the logged-in seeker
// @access  Private (Seeker)
router.post('/:id/save', protect, authorize('seeker'), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found.' });

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedJobs.some((id) => id.toString() === job._id.toString());

    if (alreadySaved) {
      user.savedJobs = user.savedJobs.filter((id) => id.toString() !== job._id.toString());
    } else {
      user.savedJobs.push(job._id);
    }

    await user.save();
    res.json({
      saved: !alreadySaved,
      savedJobs: user.savedJobs,
      message: !alreadySaved ? 'Job saved to bookmarks.' : 'Job removed from bookmarks.',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
