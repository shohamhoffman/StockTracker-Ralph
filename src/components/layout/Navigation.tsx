import { NavLink } from 'react-router-dom';
import { Home, Briefcase, User } from 'lucide-react';

const Navigation = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-100 text-primary-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <nav className="hidden md:flex items-center gap-1">
      <NavLink to="/home" className={linkClass}>
        <Home className="w-4 h-4" />
        Home
      </NavLink>
      <NavLink to="/portfolio" className={linkClass}>
        <Briefcase className="w-4 h-4" />
        Portfolio
      </NavLink>
      <NavLink to="/profile" className={linkClass}>
        <User className="w-4 h-4" />
        Profile
      </NavLink>
    </nav>
  );
};

export default Navigation;
