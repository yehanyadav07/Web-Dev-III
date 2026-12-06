import { useEffect, useState } from 'react';
import { Filter, MapPin, Search, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';

const HomePage = () => {
  const { user, fetchCurrentUser } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalJobs, setTotalJobs] = useState(0);

  const [filters, setFilters] = useState({
    keyword: '',
    location: '',
    jobType: 'All',
    workMode: 'All',
    experienceLevel: 'All',
    minSalary: '',
  });

  const savedIds = new Set(
    (user?.savedJobs || []).map((item) => (typeof item === 'string' ? item : item._id))
  );

  const fetchJobs = async (activeFilters = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (activeFilters.keyword.trim()) params.keyword = activeFilters.keyword.trim();
      if (activeFilters.location.trim()) params.location = activeFilters.location.trim();
      if (activeFilters.jobType !== 'All') params.jobType = activeFilters.jobType;
      if (activeFilters.workMode !== 'All') params.workMode = activeFilters.workMode;
      if (activeFilters.experienceLevel !== 'All') {
        params.experienceLevel = activeFilters.experienceLevel;
      }
      if (activeFilters.minSalary) params.minSalary = activeFilters.minSalary;

      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs);
      setTotalJobs(data.pagination?.total ?? data.jobs.length);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load jobs. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs(filters);
  };

  const handleFilterChange = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    fetchJobs(updated);
  };

  const handleResetFilters = () => {
    const reset = {
      keyword: '',
      location: '',
      jobType: 'All',
      workMode: 'All',
      experienceLevel: 'All',
      minSalary: '',
    };
    setFilters(reset);
    fetchJobs(reset);
  };

  const handleToggleSave = async (jobId) => {
    try {
      await api.post(`/jobs/${jobId}/save`);
      await fetchCurrentUser();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update saved jobs.');
    }
  };

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">
              <Sparkles size={14} /> Smart Recruitment & Career Platform
            </span>
            <h1>Find your next dream role or hire top engineering talent.</h1>
            <p>
              Explore verified openings, track your application pipeline in real time, and match
              your skills directly with top recruiters.
            </p>

            <form className="search-bar" onSubmit={handleSearchSubmit}>
              <div className="search-input-wrap">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Job title, skill (e.g. React, Node.js), or company..."
                  value={filters.keyword}
                  onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                />
              </div>
              <div className="search-input-wrap">
                <MapPin size={18} />
                <input
                  type="text"
                  placeholder="City or Remote..."
                  value={filters.location}
                  onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search Jobs
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="container page-section">
        <div className="jobs-layout">
          <aside className="card filters-panel">
            <h3>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <Filter size={16} /> Filters
              </span>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                Reset
              </button>
            </h3>

            <div className="filter-group">
              <label>Job Type</label>
              <select
                className="form-control"
                value={filters.jobType}
                onChange={(e) => handleFilterChange('jobType', e.target.value)}
              >
                <option value="All">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Work Mode</label>
              <select
                className="form-control"
                value={filters.workMode}
                onChange={(e) => handleFilterChange('workMode', e.target.value)}
              >
                <option value="All">All Modes</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Experience Level</label>
              <select
                className="form-control"
                value={filters.experienceLevel}
                onChange={(e) => handleFilterChange('experienceLevel', e.target.value)}
              >
                <option value="All">All Levels</option>
                <option value="Fresher">Fresher</option>
                <option value="Junior (1-2 yrs)">Junior (1-2 yrs)</option>
                <option value="Mid-Level (3-5 yrs)">Mid-Level (3-5 yrs)</option>
                <option value="Senior (5+ yrs)">Senior (5+ yrs)</option>
              </select>
            </div>

            <div className="filter-group" style={{ marginBottom: 0 }}>
              <label>Minimum Annual Salary (INR)</label>
              <select
                className="form-control"
                value={filters.minSalary}
                onChange={(e) => handleFilterChange('minSalary', e.target.value)}
              >
                <option value="">Any Salary</option>
                <option value="300000">₹3 LPA+</option>
                <option value="600000">₹6 LPA+</option>
                <option value="1000000">₹10 LPA+</option>
                <option value="1500000">₹15 LPA+</option>
              </select>
            </div>
          </aside>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                Available Openings ({totalJobs})
              </h2>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {loading ? (
              <div className="card empty-state">Loading job openings...</div>
            ) : jobs.length === 0 ? (
              <div className="card empty-state">
                <p style={{ fontWeight: 600, marginBottom: '0.4rem' }}>No matching jobs found</p>
                <p style={{ fontSize: '0.9rem' }}>
                  Try adjusting your search keywords or resetting the filters.
                </p>
              </div>
            ) : (
              <div className="jobs-grid">
                {jobs.map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    user={user}
                    isSaved={savedIds.has(job._id)}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
