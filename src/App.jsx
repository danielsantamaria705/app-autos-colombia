import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexto/AuthContext';
import Header from './componentes/common/Header';
import Navigation from './componentes/common/Navigation';
import LoginScreen from './componentes/auth/LoginScreen';
import VehicleEntryScreen from './componentes/entrada/VehicleEntryScreen';
import VehicleExitScreen from './componentes/salida/VehicleExitScreen';
import ReportsScreen from './componentes/reportes/ReportScreen';
import './App.css';

function AppContent() {
  const { isAuthenticated, user, logout, loading } = useAuth();
  const [currentScreen, setCurrentScreen] = useState('entry');

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <div className="app">
      <Header user={user} onLogout={logout} />
      <Navigation currentScreen={currentScreen} onNavigate={setCurrentScreen} />

      <main className="app-main">
        {currentScreen === 'entry' && <VehicleEntryScreen />}
        {currentScreen === 'exit' && <VehicleExitScreen />}
        {currentScreen === 'reports' && <ReportsScreen />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
