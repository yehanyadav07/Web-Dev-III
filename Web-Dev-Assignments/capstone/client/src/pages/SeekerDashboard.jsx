import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Briefcase, Calendar, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import api, { UPLOADS_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import { getStatusBadgeClass } from '../utils/format';

const SeekerDashboard = () => {
  const { user, fetchCurrentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [appsRes, savedRes, statsRes] = await Promise.all([
        api.get('/applications/my'),
        api.get('/jobs/saved'),
        api.get('/applications/stats'),
      ]);
      setApplications(appsRes.data.applications);
      setSavedJobs(savedRes.data.jobs);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleToggleSave = async (jobId) => {
    await api.post(`/jobs/${jobId}/save`);
    await fetchCurrentUser();
    loadDashboard();
  };

  const shortlistedCount =
    (stats?.statusBreakdown?.Shortlisted || 0) +
    (stats?.statusBreakdown?.['Interview Scheduled'] || 0) +
    (stats?.statusBreakdown?.Hired || 0);

  return (
    <div className="container page-section">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Job Seeker Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Track your job applications, interview updates, and bookmarked roles.
        </p>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon">
            <Briefcase size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalApplications ?? applications.length}</div>
            <div className="stat-label">Total Applications</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'var(--success-bg)', color: '#047857' }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div className="stat-value">{shortlistedCount}</div>
            <div className="stat-label">Shortlisted / Interviews</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon" style={{ background: 'var(--warning-bg)', color: '#b45309' }}>
            <Bookmark size={22} />
          </div>
          <div>
            <div className="stat-value">{savedJobs.length}</div>
            <div className="stat-label">Saved Jobs</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          My Applications ({applications.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          Saved Jobs ({savedJobs.length})
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading your dashboard...</div>
      ) : activeTab === 'applications' ? (
        applications.length === 0 ? (
          <div className="card empty-state">
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No applications yet</p>
            <Link to="/" className="btn btn-primary btn-sm">
              Browse Open Jobs
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {applications.map((app) => (
              <div key={app._id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <div>
                    <Link to={`/jobs/${app.job?._id}`}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                        {app.job?.title || 'Job Removed'}
                      </h3>
                    </Link>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      {app.job?.company} • {app.job?.location}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-neutral">
                      <Sparkles size={12} /> {app.matchScore}% Skill Match
                    </span>
                    <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Applied on {new Date(app.createdAt).toLocaleDateString()}</span>
                  <a
                    href={`${UPLOADS_BASE_URL}${app.resumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: 'var(--primary)',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <FileText size={14} /> {app.resumeOriginalName || 'View Submitted Resume'}
                  </a>
                </div>

                {(app.interviewDate || app.recruiterNote) && (
                  <div
                    style={{
                      marginTop: '0.85rem',
                      padding: '0.75rem',
                      background: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      fontSize: '0.88rem',
                    }}
                  >
                    {app.interviewDate && (
                      <p
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          fontWeight: 600,
                          color: '#b45309',
                        }}
                      >
                        <Calendar size={15} /> Interview Scheduled:{' '}
                        {new Date(app.interviewDate).toLocaleString()}
                      </p>
                    )}
                    {app.recruiterNote && (
                      <p style={{ marginTop: app.interviewDate ? '0.35rem' : 0 }}>
                        <strong>Recruiter Note:</strong> {app.recruiterNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : savedJobs.length === 0 ? (
        <div className="card empty-state">
          <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No saved jobs yet</p>
          <Link to="/" className="btn btn-primary btn-sm">
            Discover Jobs
          </Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {savedJobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              user={user}
              isSaved={true}
              onToggleSave={handleToggleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SeekerDashboard;
