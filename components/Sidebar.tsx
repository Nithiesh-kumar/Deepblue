import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FileText, Bell, Settings, Activity, LogOut, HelpCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/', roles: ['admin', 'operator', 'viewer'] },
    { label: 'Logs', icon: <FileText size={20} />, path: '/logs', roles: ['admin', 'operator', 'viewer'] },
    { label: 'Alerts', icon: <Bell size={20} />, path: '/alerts', roles: ['admin', 'operator'] },
    { label: 'Settings', icon: <Settings size={20} />, path: '/settings', roles: ['admin'] },
    { label: 'User Guide', icon: <HelpCircle size={20} />, path: '/help', roles: ['admin', 'operator', 'viewer'] },
  ];

  const filteredNavItems = navItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const baseClasses = "fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0";
  const mobileClasses = isOpen ? "translate-x-0" : "-translate-x-full";

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside className={`${baseClasses} ${mobileClasses} flex flex-col`}>
        <div className="flex items-center justify-center h-16 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center space-x-2 text-brand-500 font-bold text-xl">
            <Activity />
            <span>Reef-Watch</span>
          </div>
        </div>

        <nav className="mt-6 px-4 space-y-2 flex-1">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 flex-shrink-0">
          <div className="flex items-center space-x-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
                {user?.name.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-2 w-full text-left text-slate-400 hover:bg-slate-800 hover:text-red-400 rounded-lg transition-colors text-sm font-medium"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
