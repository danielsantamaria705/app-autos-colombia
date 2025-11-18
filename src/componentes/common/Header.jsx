import React from 'react';
import '../../estilos/Header.css';

const Header = ({ user, onLogout }) => {
  return (
    <header className="app-header">
      <div className="header-left">
        <h1>🚗 Autos Colombia - Sistema de Parqueadero</h1>
      </div>
      <div className="user-info">
        <div className="user-details">
          <span className="user-name">{user?.name || 'Usuario'}</span>
          <span className="user-role">{user?.role || 'Sin rol'}</span>
        </div>
        <button onClick={onLogout} className="btn-logout">
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
};

export default Header;