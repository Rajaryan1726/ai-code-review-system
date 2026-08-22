import { NavLink } from 'react-router-dom';
import { UserButton } from '@clerk/react';

const linkClass = ({ isActive }) =>
  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/60 ${
    isActive
      ? 'bg-violet-600 text-white shadow-sm shadow-violet-900/50'
      : 'text-violet-200/70 hover:text-white hover:bg-white/5'
  }`;

export default function NavBar() {
  return (
    <header className="sticky top-0 z-10 bg-[#0d0a1a]/80 backdrop-blur border-b border-violet-500/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 flex-shrink-0 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-sm shadow-violet-900/50">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5 text-white"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
          </div>
          <span className="font-semibold text-white tracking-tight truncate">
            <span className="hidden sm:inline">CodeReview </span>
            <span className="sm:hidden">CR</span>
            <span className="text-violet-400">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={linkClass}>
              <span className="hidden sm:inline">New Review</span>
              <span className="sm:hidden">New</span>
            </NavLink>
            <NavLink to="/history" className={linkClass}>
              History
            </NavLink>
          </nav>
          <div className="h-6 w-px bg-violet-500/15" />
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </div>
    </header>
  );
}
