import { useEffect, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import api, { UPLOADS_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatSalaryRange, getStatusBadgeClass } from '../utils/format';

const EMPTY_JOB = {
  title: '',
  company: '',
  location: '',
  jobType: 'Full-time',
  workMode: 'Hybrid',
  experienceLevel: 'Fresher',
  salaryMin: '',
  salaryMax: '',
  description: '',
  requirements: '',
  skills: '',
};

const APPLICATION_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Rejected',
  'Hired',
];

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Job Create/Edit modal state
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [jobError, setJobError] = useState('');
  const [savingJob, setSavingJob] = useState(false);

  // Applicants Modal state
  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobsRes, statsRes] = await Promise.all([
        api.get('/jobs/my-jobs'),
        api.get('/applications/stats'),
      ]);
      setJobs(jobsRes.data.jobs);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingJobId(null);
    setJobForm({ ...EMPTY_JOB, company: user?.companyName || '' });
    setJobError('');
    setJobModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      jobType: job.jobType,
      workMode: job.workMode,
      experienceLevel: job.experienceLevel,
      salaryMin: job.salaryMin || '',
      salaryMax: job.salaryMax || '',
      description: job.description,
      requirements: (job.requirements || []).join(', '),
      skills: (job.skills || []).join(', '),
    });
    setJobError('');
    setJobModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setJobError('');
    setSavingJob(true);
    try {
      if (editingJobId) {
        await api.put(`/jobs/${editingJobId}`, jobForm);
      } else {
        await api.post('/jobs', jobForm);
      }
      setJobModalOpen(false);
      await loadData();
    } catch (err) {
      setJobError(err.response?.data?.message || 'Failed to save job.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting and all its applications?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete job.');
    }
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    await api.put(`/jobs/${job._id}`, { status: nextStatus });
    loadData();
  };

  const openApplicantsModal = async (job) => {
    setSelectedJob(job);
    setApplicantsModalOpen(true);
    setLoadingApplicants(true);
    try {
      const { data } = await api.get(`/applications/job/${job._id}`);
      setApplicants(data.applications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleUpdateApplication = async (appId, updates) => {
    try {
      await api.patch(`/applications/${appId}/status`, updates);
      setApplicants((prev) =>
        prev.map((a) => (a._id === appId ? { ...a, ...updates } : a))
      );
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update application.');
    }
  };

  return (
    <div className="container page-section">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Recruiter Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Manage job openings, review applicants, and schedule interviews.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Post New Job
        </button>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <Briefcase size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalJobs ?? jobs.length}</div>
            <div className="stat-label">Total Jobs Posted</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-bg)', color: '#047857' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.openJobs ?? 0}</div>
            <div className="stat-label">Active Openings</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'var(--info-bg)', color: '#1d4ed8' }}>
            <Users size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalApplications ?? 0}</div>
            <div className="stat-label">Total Applicants</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: '#b45309' }}>
            <Eye size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalViews ?? 0}</div>
            <div className="stat-label">Total Job Views</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1rem' }}>
          Your Job Postings
        </h2>

        {loading ? (
          <div className="empty-state">Loading your jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
              You haven&apos;t posted any jobs yet.
            </p>
            <button className="btn btn-primary btn-sm" onClick={openCreateModal}>
              Post Your First Job
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Role &amp; Location</th>
                  <th>Compensation</th>
                  <th>Applicants</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job._id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{job.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {job.location} • {job.jobType} ({job.workMode})
                      </div>
                    </td>
                    <td>{formatSalaryRange(job.salaryMin, job.salaryMax)}</td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => openApplicantsModal(job)}
                      >
                        <Users size={14} /> View ({job.applicantsCount || 0})
                      </button>
                    </td>
                    <td>
                      <button
                        className={`badge ${
                          job.status === 'open' ? 'badge-success' : 'badge-neutral'
                        }`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        onClick={() => handleToggleJobStatus(job)}
                        title="Click to toggle Open/Closed"
                      >
                        {job.status === 'open' ? 'Open' : 'Closed'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(job)}
                          title="Edit Job"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteJob(job._id)}
                          title="Delete Job"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Job Modal */}
      {jobModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h2>{editingJobId ? 'Edit Job Posting' : 'Post a New Job'}</h2>
              <button className="icon-btn" onClick={() => setJobModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            {jobError && <div className="alert alert-error">{jobError}</div>}

            <form onSubmit={handleSaveJob}>
              <div className="form-group">
                <label>Job Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Company *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Bengaluru, India"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Job Type</label>
                  <select
                    className="form-control"
                    value={jobForm.jobType}
                    onChange={(e) => setJobForm({ ...jobForm, jobType: e.target.value })}
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Work Mode</label>
                  <select
                    className="form-control"
                    value={jobForm.workMode}
                    onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                  >
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Experience</label>
                  <select
                    className="form-control"
                    value={jobForm.experienceLevel}
                    onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })}
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="Junior (1-2 yrs)">Junior (1-2 yrs)</option>
                    <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                    <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Min Salary (INR / year)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 600000"
                    value={jobForm.salaryMin}
                    onChange={(e) => setJobForm({ ...jobForm, salaryMin: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Max Salary (INR / year)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 1000000"
                    value={jobForm.salaryMax}
                    onChange={(e) => setJobForm({ ...jobForm, salaryMax: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Required Skills (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="React, Node.js, MongoDB, Express"
                  value={jobForm.skills}
                  onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Requirements (comma-separated)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="B.Tech in CS, Strong JS fundamentals, Git experience"
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Job Description *</label>
                <textarea
                  rows={4}
                  className="form-control"
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setJobModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingJob}>
                  {savingJob ? 'Saving...' : editingJobId ? 'Update Job' : 'Publish Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Applicants Management Modal */}
      {applicantsModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '820px' }}>
            <div className="modal-header">
              <div>
                <h2>Applicants for {selectedJob?.title}</h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Sorted by skill match score
                </p>
              </div>
              <button className="icon-btn" onClick={() => setApplicantsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            {loadingApplicants ? (
              <div className="empty-state">Loading applicants...</div>
            ) : applicants.length === 0 ? (
              <div className="empty-state">No applications received for this role yet.</div>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {applicants.map((app) => (
                  <div
                    key={app._id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '10px',
                      padding: '1rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <div>
                        <h4 style={{ fontWeight: 700 }}>{app.applicant?.name}</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          {app.applicant?.email} • {app.applicant?.headline || 'Candidate'} (
                          {app.applicant?.experienceYears || 0} yrs exp)
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="badge badge-success">{app.matchScore}% Match</span>
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </div>
                    </div>

                    {app.applicant?.skills?.length > 0 && (
                      <div className="skills-list" style={{ marginBottom: '0.65rem' }}>
                        {app.applicant.skills.map((s) => (
                          <span key={s} className="skill-tag">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {app.coverLetter && (
                      <p
                        style={{
                          fontSize: '0.88rem',
                          background: '#f8fafc',
                          padding: '0.65rem',
                          borderRadius: '8px',
                          marginBottom: '0.75rem',
                        }}
                      >
                        <strong>Cover Letter:</strong> {app.coverLetter}
                      </p>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.75rem',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <a
                        href={`${UPLOADS_BASE_URL}${app.resumeUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        <FileText size={14} /> View Resume
                      </a>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <select
                          className="form-control"
                          style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                          value={app.status}
                          onChange={(e) =>
                            handleUpdateApplication(app._id, { status: e.target.value })
                          }
                        >
                          {APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <input
                          type="datetime-local"
                          className="form-control"
                          style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.82rem' }}
                          value={
                            app.interviewDate
                              ? new Date(app.interviewDate).toISOString().slice(0, 16)
                              : ''
                          }
                          onChange={(e) =>
                            handleUpdateApplication(app._id, {
                              interviewDate: e.target.value || null,
                              status: e.target.value ? 'Interview Scheduled' : app.status,
                            })
                          }
                          title="Schedule Interview Date"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
