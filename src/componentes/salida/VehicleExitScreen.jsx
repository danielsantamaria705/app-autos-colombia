import React, { useState, useEffect, useCallback } from 'react';
import { obtenerMovimientosPendientes, registerVehicleExit } from '../../servicios/Api';
import '../../estilos/VehicleExit.css';

const VehicleExitScreen = () => {
  const [searchPlate, setSearchPlate] = useState('');
  const [activeVehicles, setActiveVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [exitTime, setExitTime] = useState('');
  const [permanence, setPermanence] = useState('');
  const [cost, setCost] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  const calculatePermanence = useCallback(() => {
    if (!selectedVehicle) return;

    const horaEntrada = new Date(selectedVehicle.horaEntrada || selectedVehicle.horaEntrada);
    const exit = new Date();
    const diffMs = exit - horaEntrada;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    setPermanence(`${diffHours} Horas y ${diffMinutes} Minutos`);

    const calculatedCost = (diffHours + (diffMinutes > 0 ? 1 : 0)) * selectedVehicle.costo;
    setCost(`$${calculatedCost.toLocaleString('es-CO')}`);
  }, [selectedVehicle]);

  const loadActiveVehicles = useCallback(async () => {
    setLoadingVehicles(true);
    try {
      const data = await obtenerMovimientosPendientes();
      setActiveVehicles(data || []);
    } catch (err) {
      console.error('Error al cargar vehículos:', err);
      setMessage('❌ Error al cargar vehículos activos');
      setActiveVehicles([]);
    } finally {
      setLoadingVehicles(false);
    }
  }, []);

  useEffect(() => {
    loadActiveVehicles();
  }, [loadActiveVehicles]);

  useEffect(() => {
    if (selectedVehicle) {
      const updateTime = () => {
        setExitTime(new Date().toLocaleTimeString('es-CO'));
        calculatePermanence();
      };
      
      updateTime();
      const interval = setInterval(updateTime, 1000);
      
      return () => clearInterval(interval);
    }
  }, [selectedVehicle, calculatePermanence]);

  const handleVehicleSelect = (vehicle) => {
    setSelectedVehicle(vehicle);
    setSearchPlate(vehicle.placa);
    setMessage('');
  };

  const handleConfirmExit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const vehiclePlate = selectedVehicle.placa;
      
      // Usar la placa en lugar del ID
      await registerVehicleExit(vehiclePlate);

      setMessage(`✔️ Salida registrada. Celda ${selectedVehicle.cell || selectedVehicle.celda} liberada.`);
      
      setTimeout(() => {
        setSelectedVehicle(null);
        setSearchPlate('');
        setPermanence('');
        setCost('');
        setExitTime('');
        setMessage('');
        loadActiveVehicles();
      }, 3000);
    } catch (err) {
      console.error('Error al registrar salida:', err);
      setMessage(`❌ ${err.message || 'Error al registrar la salida'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value.toUpperCase();
    setSearchPlate(value);
    
    // Limpiar selección si se modifica la búsqueda
    if (selectedVehicle) {
      const currentPlate = selectedVehicle.licensePlate || selectedVehicle.placa;
      if (value !== currentPlate) {
        setSelectedVehicle(null);
        setPermanence('');
        setCost('');
        setExitTime('');
      }
    }
  };

  const filteredVehicles = activeVehicles.filter(v => {
    const plate = v.licensePlate || v.placa || '';
    return plate.toUpperCase().includes(searchPlate);
  });

  return (
    <div className="exit-container">
      <div className="exit-card">
        <h2>📤 Registro de Salida de Vehículo</h2>

        <form onSubmit={handleConfirmExit} className="exit-form">
          <div className="form-group">
            <label htmlFor="search">Buscar Placa Activa:</label>
            <input
              id="search"
              type="text"
              value={searchPlate}
              onChange={handleSearchChange}
              placeholder="Ingrese la placa"
              maxLength="8"
              disabled={loading}
            />
            {loadingVehicles && <small className="loading-text">Cargando vehículos...</small>}
          </div>

          {searchPlate && !selectedVehicle && filteredVehicles.length > 0 && (
            <div className="dropdown-vehicles">
              {filteredVehicles.map((vehicle, index) => (
                <button
                  key={vehicle.id || index}
                  type="button"
                  className="vehicle-option"
                  onClick={() => handleVehicleSelect(vehicle)}
                  disabled={loading}
                >
                  {vehicle.licensePlate || vehicle.placa} (Celda {vehicle.cell || vehicle.celda})
                </button>
              ))}
            </div>
          )}

          {searchPlate && !selectedVehicle && filteredVehicles.length === 0 && !loadingVehicles && (
            <div className="no-results">
              ⚠️ No se encontraron vehículos activos con esa placa
            </div>
          )}

          {selectedVehicle && (
            <>
              <div className="info-section">
                <div className="info-row">
                  <span className="label">Placa:</span>
                  <span className="value">{selectedVehicle.placa}</span>
                </div>
                <div className="info-row">
                  <span className="label">Celda:</span>
                  <span className="value">{selectedVehicle.celda}</span>
                </div>
                <div className="info-row">
                  <span className="label">Tipo:</span>
                  <span className="value">
                    {selectedVehicle.tipo === 1 || selectedVehicle.tipo === 2 ? '🚗 Carro' : '🏍️ Moto'}
                  </span>
                </div>
                <div className="info-row">
                  <span className="label">Hora de Entrada:</span>
                  <span className="value">
                    {new Date(selectedVehicle.horaEntrada || selectedVehicle.horaEntrada).toLocaleString('es-CO')}
                  </span>
                </div>
                <div className="info-row">
                  <span className="label">Hora de Salida:</span>
                  <span className="value">{exitTime} (Automático)</span>
                </div>
              </div>

              <div className="summary-section">
                <div className="summary-item">
                  <span className="label">⏱️ Tiempo de Permanencia:</span>
                  <span className="value">{permanence}</span>
                </div>
                <div className="summary-item">
                  <span className="label">💰 Tarifa Calculada:</span>
                  <span className="value highlight">{cost}</span>
                </div>
              </div>
            </>
          )}

          {message && (
            <div className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={!selectedVehicle || loading}
            className="btn-primary"
          >
            {loading ? 'Procesando...' : 'Confirmar Salida y Liberar Celda'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VehicleExitScreen;