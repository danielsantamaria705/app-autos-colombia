import React, { useState, useEffect } from 'react';
import { checkVehicleStatus, registerVehicleEntry, getUser } from '../../servicios/Api';
import '../../estilos/VehicleEntry.css';

const VehicleEntryScreen = () => {
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleType, setVehicleType] = useState('carro');
  const [entryTime, setEntryTime] = useState('');
  const [membershipStatus, setMembershipStatus] = useState(null);
  const [assignedCell, setAssignedCell] = useState(null);
  const [availableCellId, setAvailableCellId] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Actualizar la hora cada segundo
    const updateTime = () => {
      setEntryTime(new Date().toLocaleTimeString('es-CO'));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const handlePlateChange = async (e) => {
    const plate = e.target.value.toUpperCase();
    setLicensePlate(plate);
    setMessage('');
    setMembershipStatus(null);
    setAvailableCellId(null);
    setAssignedCell(null);

    // Verificar el estado del vehículo cuando la placa tenga al menos 6 caracteres
    if (plate.length >= 6) {
      await checkVehicleStatusHandler(plate);
    }
  };

  const checkVehicleStatusHandler = async (plate) => {
    try {
      const data = await checkVehicleStatus(plate);
      
      setMembershipStatus(data.estadoMensualidad);
      
      // Obtener celda disponible si viene en la respuesta
      if (data.availableCellId) {
        setAvailableCellId(data.availableCellId);
        setAssignedCell(data.assignedCell);
      }
      
      if (data.estadoMensualidad === 'Expirada') {
        setMessage('⚠️ Advertencia: Mensualidad Expirada');
      } else if (data.estadoMensualidad === 'Vigente') {
        setMessage('✔️ Mensualidad Vigente');
      }
      
      if (!data.disponible) {
        setMessage('⚠️ Este vehículo ya tiene un registro de entrada activo');
      }
    } catch (err) {
      console.error('Error al verificar vehículo:', err);
      setMessage('⚠️ No se pudo verificar el estado del vehículo');
      setMembershipStatus(null);
    }
  };

  const handleRegisterEntry = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Validación de mensualidad vencida
    if (membershipStatus === 'vencida') {
      setMessage('❌ No se puede registrar entrada con mensualidad vencida');
      setLoading(false);
      return;
    }

    // Validación de usuario
    const user = getUser();
    if (!user || !user.id_usuario) {
      setMessage('❌ Error: Usuario no autenticado');
      setLoading(false);
      return;
    }

    // Validación de celda disponible
    if (!availableCellId) {
      setMessage('❌ No hay celdas disponibles para este tipo de vehículo');
      setLoading(false);
      return;
    }

    try {
      // Enviar datos con el esquema requerido
      const entryData = {
        placa: licensePlate,
        idCelda: availableCellId, // ID de la celda asignada
        idAdmin: user.id_usuario // ID del administrador logueado
      };

      await registerVehicleEntry(entryData);

      // Manejar respuesta
      setMessage(`✔️ Registro Exitoso - Celda asignada`);
      
      // Limpiar formulario después de 3 segundos
      setTimeout(() => {
        setLicensePlate('');
        setAssignedCell(null);
        setMembershipStatus(null);
        setAvailableCellId(null);
        setMessage('');
      }, 3000);
    } catch (err) {
      console.error('Error al registrar entrada:', err);
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="entry-container">
      <div className="entry-card">
        <h2>📥 Registro de Entrada de Vehículo</h2>

        <form onSubmit={handleRegisterEntry} className="entry-form">
          <div className="form-group">
            <label htmlFor="plate">Placa del Vehículo</label>
            <input
              id="plate"
              type="text"
              value={licensePlate}
              onChange={handlePlateChange}
              placeholder="Ej: ABC-123"
              maxLength="8"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="type">Tipo de Vehículo</label>
            <select
              id="type"
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              disabled={loading}
            >
              <option value="carro">🚗 Carro</option>
              <option value="moto">🏍️ Moto</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="entryTime">Hora de Entrada</label>
            <input
              id="entryTime"
              type="text"
              value={entryTime}
              readOnly
              className="readonly-field"
            />
          </div>

          <div className="form-group">
            <label>Estado Mensualidad</label>
            <div className={`status-badge ${membershipStatus || ''}`}>
              {membershipStatus ? (
                membershipStatus === 'activa' ? '✔️ Activa' : '❌ Vencida'
              ) : 'Ingrese placa para verificar'}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cell">Celda Asignada</label>
            <input
              id="cell"
              type="text"
              value={assignedCell || ''}
              readOnly
              placeholder="Se asignará al verificar la placa"
              className="readonly-field"
            />
          </div>

          {message && (
            <div className={`message ${message.includes('❌') ? 'error' : message.includes('⚠️') ? 'warning' : 'success'}`}>
              {message}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading || !licensePlate || licensePlate.length < 6 || !availableCellId}
            className="btn-primary"
          >
            {loading ? 'Registrando...' : 'Registrar Entrada'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VehicleEntryScreen;