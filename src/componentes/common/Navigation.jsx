import React from 'react';
import '../../estilos/Navigation.css';

const Navigation = ({ currentScreen, onNavigate }) => {
  const menuItems = [
    { id: 'entry', label: '📥 Entrada', icon: 'entry' },
    { id: 'exit', label: '📤 Salida', icon: 'exit' },
    { id: 'reports', label: '📊 Reportes', icon: 'reports' }
  ];

  return (
    <nav className="app-nav">
      <div className="nav-container">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${currentScreen === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
            title={item.label}
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;