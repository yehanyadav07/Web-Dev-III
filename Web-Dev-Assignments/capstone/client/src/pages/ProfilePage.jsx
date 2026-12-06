import { useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import api, { UPLOADS_BASE_URL } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    bio: user?.bio || '',
    skills: (user?.skills || []).join(', '),
    experienceYears: user?.experienceYears || 0,
    location: user?.location || '',
    portfolioUrl: user?.portfolioUrl || '',
    companyName: user?.companyName || '',
    companyWebsite: user?.companyWebsite || '',
    companyDescription: user?.companyDescription || '',
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const { data } = await api.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data.user);
      setMessage('Profile updated successfully!');
      setResumeFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="card" style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          Your Profile
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.92rem' }}>
          Keep your details up to date for better{' '}
          {user?.role === 'seeker' ? 'job skill matching' : 'company branding'}.
        </p>

        {message && (
          <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} /> {message}
          </div>
        )}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Bengaluru, India"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          {user?.role === 'seeker' ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label>Professional Headline</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Full Stack MERN Developer"
                    value={form.headline}
                    onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    className="form-control"
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Skills (comma-separated — used for Skill Match %)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="React, Node.js, Express, MongoDB, JavaScript"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Portfolio / GitHub / LinkedIn URL</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://github.com/username"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Bio / Summary</label>
                <textarea
                  rows={3}
                  className="form-control"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Default Resume (PDF, DOC, DOCX)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="form-control"
                  onChange={(e) => setResumeFile(e.target.files[0] || null)}
                />
                {user?.defaultResumeUrl && (
                  <a
                    href={`${UPLOADS_BASE_URL}${user.defaultResumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.84rem',
                      color: 'var(--primary)',
                      marginTop: '0.4rem',
                      fontWeight: 600,
                    }}
                  >
                    <FileText size={14} /> View Current Default Resume
                  </a>
                )}
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group">
                  <label>Company Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Company Website</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://company.com"
                    value={form.companyWebsite}
                    onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  rows={4}
                  className="form-control"
                  value={form.companyDescription}
                  onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
