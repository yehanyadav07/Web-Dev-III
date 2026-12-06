import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  FileUp,
  IndianRupee,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { computeClientMatchScore, formatSalaryRange } from '../utils/format';

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, fetchCurrentUser } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState('');
  const [applyError, setApplyError] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job details.');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  const isSaved = (user?.savedJobs || []).some(
    (item) => (typeof item === 'string' ? item : item._id) === id
  );

  const handleToggleSave = async () => {
    if (!user) return navigate('/login');
    try {
      await api.post(`/jobs/${id}/save`);
      await fetchCurrentUser();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update bookmark.');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setApplySuccess('');

    if (!resumeFile && !user?.defaultResumeUrl) {
      setApplyError('Please attach your resume (PDF, DOC, or DOCX).');
      return;
    }

    const formData = new FormData();
    if (resumeFile) formData.append('resume', resumeFile);
    formData.append('coverLetter', coverLetter);

    setSubmitting(true);
    try {
      const { data } = await api.post(`/applications/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setApplySuccess(data.message || 'Application submitted!');
      setCoverLetter('');
      setResumeFile(null);
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card empty-state">Loading job details...</div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Job not found'}</div>
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Jobs
        </Link>
      </div>
    );
  }

  const matchScore =
    user?.role === 'seeker' ? computeClientMatchScore(user.skills, job.skills) : null;

  return (
    <div className="container page-section">
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--text-muted)',
          fontWeight: 600,
          marginBottom: '1.25rem',
        }}
      >
        <ArrowLeft size={16} /> Back to all jobs
      </Link>

      <div className="jobs-layout" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
        <div className="card">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '1rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.25rem' }}>
                {job.title}
              </h1>
              <p
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                <Building2 size={16} /> {job.company}
              </p>
            </div>

            {user?.role === 'seeker' && (
              <button
                className={`btn btn-outline btn-sm`}
                onClick={handleToggleSave}
              >
                <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                {isSaved ? 'Saved' : 'Save Job'}
              </button>
            )}
          </div>

          <div className="job-meta" style={{ marginBottom: '1.25rem' }}>
            <span>
              <MapPin size={15} /> {job.location}
            </span>
            <span>
              <Briefcase size={15} /> {job.jobType} ({job.workMode})
            </span>
            <span>
              <IndianRupee size={15} /> {formatSalaryRange(job.salaryMin, job.salaryMax)}
            </span>
            <span>
              <Users size={15} /> {job.applicantsCount || 0} Applicants
            </span>
            <span>
              <Eye size={15} /> {job.viewsCount || 0} Views
            </span>
          </div>

          {matchScore !== null && (
            <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={16} />
              <span>
                Your profile matches <strong>{matchScore}%</strong> of the required skills for this role.
              </span>
            </div>
          )}

          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Job Description</h3>
            <p style={{ whiteSpace: 'pre-line', color: 'var(--text-main)' }}>{job.description}</p>
          </div>

          {job.requirements?.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Key Requirements</h3>
              <ul style={{ paddingLeft: '1.25rem', display: 'grid', gap: '0.4rem' }}>
                {job.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {job.skills?.length > 0 && (
            <div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Required Skills</h3>
              <div className="skills-list">
                {job.skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Apply for this Role
          </h3>

          {job.status !== 'open' ? (
            <div className="alert alert-error">This position is currently closed.</div>
          ) : !user ? (
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', marginBottom: '1rem' }}>
                Sign in as a Job Seeker to upload your resume and submit an application.
              </p>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Log In to Apply
              </Link>
            </div>
          ) : user.role === 'recruiter' ? (
            <div className="alert alert-error" style={{ marginBottom: 0 }}>
              You are logged in as a Recruiter. Switch to a Job Seeker account to apply.
            </div>
          ) : applySuccess ? (
            <div className="alert alert-success">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                <CheckCircle2 size={18} /> {applySuccess}
              </div>
              <Link
                to="/seeker/dashboard"
                className="btn btn-primary btn-sm"
                style={{ marginTop: '0.85rem' }}
              >
                Track Application Status
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApply}>
              {applyError && <div className="alert alert-error">{applyError}</div>}

              <div className="form-group">
                <label>
                  Upload Resume (PDF, DOC, DOCX - max 5MB)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="form-control"
                  onChange={(e) => setResumeFile(e.target.files[0] || null)}
                />
                {user.defaultResumeUrl && !resumeFile && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--success)', marginTop: '0.35rem' }}>
                    <FileUp size={13} style={{ verticalAlign: 'middle' }} /> Your saved profile resume
                    will be used if you don&apos;t upload a new one.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label>Cover Letter / Note to Recruiter (Optional)</label>
                <textarea
                  rows={4}
                  className="form-control"
                  placeholder="Briefly explain why you're a great fit for this role..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};

export default JobDetailPage;
