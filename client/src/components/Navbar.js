import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LogOut,
  User,
  Menu,
  X,
  Sparkles,
  Shield
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/interview', label: 'Mock Interview' },
  { to: '/technical-prep', label: 'Technical' },
  { to: '/hr-interview', label: 'HR' },
  { to: '/coding-round', label: 'Coding' },
  { to: '/resume-analyzer', label: 'Resume' },
  { to: '/study-plan', label: 'Study Plan' },
  { to: '/performance', label: 'Analytics' },
  { to: '/ai-chat', label: 'AI Coach' }
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAuthPage = ['/login', '/register', '/forgot-password'].includes(location.pathname)
    || location.pathname.startsWith('/reset-password');

  if (isAuthPage) {
    return null;
  }

  return (
    <nav className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
              <Sparkles className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              InterviewAI <span className="text-indigo-600">Pro</span>
            </span>
          </Link>

          {user ? (
            <div className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.to} to={item.to}>{item.label}</NavLink>
              ))}
              {user.role === 'admin' && (
                <NavLink to="/admin">
                  <span className="inline-flex items-center gap-1 text-violet-700">
                    <Shield size={14} /> Admin
                  </span>
                </NavLink>
              )}

              <div className="flex items-center gap-2 ml-3 pl-3 border-l border-slate-200">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition text-sm font-medium text-slate-700"
                  title="Profile Settings"
                >
                  <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                  <span className="hidden xl:inline">{user.name?.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                  title="Logout"
                >
                  <LogOut size={17} />
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/login"
                className="text-slate-600 hover:text-slate-900 transition text-sm font-medium px-3.5 py-2 rounded-lg hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-100 space-y-1">
            {user ? (
              <>
                {NAV_ITEMS.map((item) => (
                  <MobileNavLink key={item.to} to={item.to} onClick={() => setMobileMenuOpen(false)}>
                    {item.label}
                  </MobileNavLink>
                ))}
                {user.role === 'admin' && (
                  <MobileNavLink to="/admin" onClick={() => setMobileMenuOpen(false)}>
                    Admin Panel
                  </MobileNavLink>
                )}
                <MobileNavLink to="/profile" onClick={() => setMobileMenuOpen(false)}>
                  <span className="inline-flex items-center gap-2"><User size={16} /> Profile Settings</span>
                </MobileNavLink>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <>
                <MobileNavLink to="/login" onClick={() => setMobileMenuOpen(false)}>Sign In</MobileNavLink>
                <MobileNavLink to="/register" onClick={() => setMobileMenuOpen(false)}>Create Account</MobileNavLink>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

const NavLink = ({ to, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
        isActive
          ? 'bg-indigo-50 text-indigo-700 font-semibold'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      {children}
    </Link>
  );
};

const MobileNavLink = ({ to, children, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition ${
        isActive
          ? 'bg-indigo-50 text-indigo-700 font-semibold'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {children}
    </Link>
  );
};

export default Navbar;
