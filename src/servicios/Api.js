const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Función auxiliar para obtener el token
const getAuthToken = () => {
  return localStorage.getItem('token');
};

// Función auxiliar para obtener el usuario
export const getUser = () => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Error al parsear usuario:', error);
    return null;
  }
};

// Función auxiliar para manejar errores
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Error ${response.status}: ${response.statusText}`);
  }
  return response.json();
};

// ==================== AUTENTICACIÓN ====================
export const loginUser = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  return handleResponse(response);
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// ==================== VEHÍCULOS ====================

// Verificar estado del vehículo (placa, mensualidad, etc.)
export const checkVehicleStatus = async (licensePlate) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/vehiculo/${licensePlate}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};

// Registrar entrada de vehículo
export const registerVehicleEntry = async (vehicleData) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/movimiento/entrada`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(vehicleData)
  });
  return handleResponse(response);
};

// Obtener lista de vehículos activos
export const fetchActivevehiculo = async () => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/vehiculo`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};

// Obtener lista de movimientos pendientes
export const obtenerMovimientosPendientes = async () => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/vehiculo/movimientos/pendientes`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};

// Registrar salida de vehículo
export const registerVehicleExit = async (placa) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/movimiento/salida`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ placa })
  });
  return handleResponse(response);
};

// ==================== REPORTES ====================

// Generar reporte de movimientos
export const generateReport = async (startDate, endDate) => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/reporte?fechaInicio=${startDate}&fechaFin=${endDate}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};

// Exportar reporte en PDF o CSV
export const exportReport = async (startDate, endDate, format) => {
  const token = getAuthToken();
  const response = await fetch(
    `${API_BASE_URL}/reporte/export?format=${format}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ startDate, endDate })
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Error al exportar');
  }

  // Descargar el archivo
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `reporte-movimientos.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// ==================== CELDAS ====================

// Obtener celdas disponibles
export const fetchAvailableCells = async () => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/celda/available`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};

// ==================== USUARIOS ====================

// Obtener perfil del usuario actual
export const fetchUserProfile = async () => {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/usuario/profile`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });
  return handleResponse(response);
};