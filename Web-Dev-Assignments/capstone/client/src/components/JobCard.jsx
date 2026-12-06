import { Link } from 'react-router-dom';
import { Bookmark, Clock, IndianRupee, MapPin, Sparkles } from 'lucide-react';
import { computeClientMatchScore, formatSalaryRange } from '../utils/format';

const JobCard = ({ job, isSaved, onToggleSave, user }) => {
  const matchScore =
    user?.role === 'seeker' ? computeClientMatchScore(user.skills, job.skills) : null;

  return (
    <article className="card job-card">
      <div>
        <div className="job-card-header">
          <div>
            <Link to={`/jobs/${job._id}`}>
              <h3 className="job-title">{job.title}</h3>
            </Link>
            <p className="job-company">{job.company}</p>
          </div>
          {user?.role === 'seeker' && (
            <button
              className={`icon-btn ${isSaved ? 'saved' : ''}`}
              onClick={() => onToggleSave(job._id)}
              title={isSaved ? 'Remove from saved jobs' : 'Save job'}
              aria-label="Toggle save job"
            >
              <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <div className="job-meta">
          <span>
            <MapPin size={14} /> {job.location}
          </span>
          <span>
            <Clock size={14} /> {job.jobType} • {job.workMode}
          </span>
          <span>
            <IndianRupee size={14} /> {formatSalaryRange(job.salaryMin, job.salaryMax)}
          </span>
        </div>

        {job.skills?.length > 0 && (
          <div className="skills-list">
            {job.skills.slice(0, 4).map((skill) => (
              <span key={skill} className="skill-tag">
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="skill-tag">+{job.skills.length - 4}</span>
            )}
          </div>
        )}
      </div>

      <div className="job-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span className="badge badge-neutral">{job.experienceLevel}</span>
          {matchScore !== null && (
            <span className="badge badge-success" title="Skill match with your profile">
              <Sparkles size={12} /> {matchScore}% Match
            </span>
          )}
        </div>
        <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
};

export default JobCard;
