import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = () => {
  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/questions', label: 'Questions', icon: '❓' },
    { path: '/topics', label: 'Topics', icon: '📚' },
    { path: '/categories', label: 'Categories', icon: '🏷️' },
    { path: '/difficulties', label: 'Difficulties', icon: '⚡' },
    { path: '/users', label: 'Users', icon: '👥' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h4>Admin Dashboard</h4>
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;

