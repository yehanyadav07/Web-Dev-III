import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <Briefcase size={20} />
          </span>
          <span>HirePulse</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Browse Jobs
          </NavLink>
          {user?.role === 'seeker' && (
            <NavLink
              to="/seeker/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={16} />
              My Applications
            </NavLink>
          )}
          {user?.role === 'recruiter' && (
            <NavLink
              to="/recruiter/dashboard"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <LayoutDashboard size={16} />
              Recruiter Hub
            </NavLink>
          )}
          {user && (
            <NavLink
              to="/profile"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <User size={16} />
              Profile
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                Hi, <strong>{user.name.split(' ')[0]}</strong> ({user.role})
              </span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="navbar-mobile-drawer">
          <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
            Browse Jobs
          </Link>
          {user?.role === 'seeker' && (
            <Link
              to="/seeker/dashboard"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              My Applications
            </Link>
          )}
          {user?.role === 'recruiter' && (
            <Link
              to="/recruiter/dashboard"
              className="nav-link"
              onClick={() => setMobileOpen(false)}
            >
              Recruiter Hub
            </Link>
          )}
          {user ? (
            <>
              <Link to="/profile" className="nav-link" onClick={() => setMobileOpen(false)}>
                Profile
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
