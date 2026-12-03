import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import Landing from './pages/Landing';
import ForgotPassword from './pages/ForgotPassword';
import Legal from './pages/Legal';

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...props }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
    useNavigate: () => jest.fn(),
    useParams: () => ({}),
    useLocation: () => ({ pathname: '/' })
  }),
  { virtual: true }
);

jest.mock('./context/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false, login: jest.fn(), logout: jest.fn() })
}));

describe('InterviewAI Pro Frontend Components', () => {
  it('renders the Landing page hero and core platform pillars', () => {
    render(<Landing />);
    expect(screen.getByText(/AI & ML diagnostics/i)).toBeInTheDocument();
    expect(screen.getByText(/AI Mock Interviews/i)).toBeInTheDocument();
    expect(screen.getByText(/Start Free Preparation/i)).toBeInTheDocument();
  });

  it('renders ForgotPassword reset request form', () => {
    render(<ForgotPassword />);
    expect(screen.getByText(/Reset your password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Request Reset Link/i })).toBeInTheDocument();
  });

  it('renders Privacy and Terms legal documentation', () => {
    render(<Legal type="privacy" />);
    expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
  });
});
