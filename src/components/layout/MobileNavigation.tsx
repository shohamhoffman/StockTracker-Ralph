import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Briefcase, User } from 'lucide-react';

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileNavigation = ({ isOpen, onClose }: MobileNavigationProps) => {
  const navRef = useRef<HTMLDivElement>(null);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-colors min-h-[44px] ${
      isActive
        ? 'bg-primary-100 text-primary-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 active:bg-gray-200'
    }`;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="md:hidden fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in menu */}
      <div
        ref={navRef}
        className="md:hidden fixed top-16 left-0 right-0 bg-white z-50 border-b border-gray-200 shadow-lg animate-slide-down"
        role="navigation"
        aria-label="Mobile navigation"
      >
        <nav className="p-4 space-y-2">
          <NavLink to="/home" className={linkClass} onClick={onClose}>
            <Home className="w-5 h-5" />
            Home
          </NavLink>
          <NavLink to="/portfolio" className={linkClass} onClick={onClose}>
            <Briefcase className="w-5 h-5" />
            Portfolio
          </NavLink>
          <NavLink to="/profile" className={linkClass} onClick={onClose}>
            <User className="w-5 h-5" />
            Profile
          </NavLink>
        </nav>
      </div>
    </>
  );
};

export default MobileNavigation;
