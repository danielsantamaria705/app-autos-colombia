import React, { useState } from 'react';
import { generateReport, exportReport } from '../../servicios/Api';
import '../../estilos/Reporte.css';

const ReportsScreen = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reportData, setReportData] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handleGenerateReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setReportData([]);

    try {
      if (!startDate || !endDate) {
        throw new Error('Por favor seleccione ambas fechas');
      }

      if (new Date(startDate) > new Date(endDate)) {
        throw new Error('La fecha inicial no puede ser mayor a la fecha final');
      }

      const data = await generateReport(startDate, endDate);
      
      setReportData(data.data || []);
      setHasGenerated(true);
      
      if (data.data.length === 0) {
        setMessage(`⚠️ No hay registros en el rango ${startDate} al ${endDate}`);
      } else {
        setMessage(`✔️ Reporte generado: ${data.data.length} registros encontrados`);
      }
    } catch (err) {
      setMessage(`❌ ${err.message}`);
      setReportData([]);
      setHasGenerated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    if (!startDate || !endDate) {
      setMessage('❌ Por favor genere el reporte primero');
      return;
    }

    try {
      setLoading(true);
      await exportReport(startDate, endDate, format);
      setMessage(`✔️ Archivo ${format.toUpperCase()} descargado correctamente`);
    } catch (err) {
      setMessage(`❌ Error al exportar: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleString('es-CO', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculatePermanence = (entryTime, exitTime) => {
    if (!entryTime || !exitTime) return '—';
    
    const entry = new Date(entryTime);
    const exit = new Date(exitTime);
    const diffMs = exit - entry;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours === 0 && diffMinutes === 0) {
      return 'Menos de 1 min';
    }

    return `${diffHours}h ${diffMinutes}m`;
  };

  return (
    <div className="reports-container">
      <div className="reports-card">
        <h2>📊 Generación de Reportes de Movimientos</h2>

        <form onSubmit={handleGenerateReport} className="filters-section">
          <div className="form-group">
            <label htmlFor="startDate">Fecha Inicial:</label>
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">Fecha Final:</label>
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Generando...' : 'Generar Reporte'}
          </button>
        </form>

        {message && (
          <div className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {hasGenerated && reportData.length > 0 && (
          <>
            <div className="range-label">
              📅 Reporte del {startDate} al {endDate} | {reportData.length} registro(s)
            </div>

            <div className="export-buttons">
              <button 
                className="btn-secondary"
                onClick={() => handleExport('pdf')}
                disabled={loading}
              >
                📥 Exportar (PDF)
              </button>
              <button 
                className="btn-secondary"
                onClick={() => handleExport('csv')}
                disabled={loading}
              >
                📥 Exportar (CSV)
              </button>
            </div>

            <div className="table-section">
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>Placa</th>
                    <th>Tipo</th>
                    <th>Celda</th>
                    <th>Hora Entrada</th>
                    <th>Hora Salida</th>
                    <th>Permanencia</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((row, idx) => (
                    <tr key={idx}>
                      <td className="plate">{row.placa}</td>
                      <td>{row.tipo === 1 ? '🚗 Carro' : '🏍️ Moto'}</td>
                      <td className="cell">{row.celda}</td>
                      <td>{formatDate(row.horaEntrada)}</td>
                      <td>
                        {row.horaSalida ? formatDate(row.horaSalida) : '—'}
                      </td>
                      <td className="permanence">
                        {calculatePermanence(row.horaEntrada, row.horaSalida)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {hasGenerated && reportData.length === 0 && (
          <div className="no-data">
            <p>📭 No hay datos para mostrar en este rango de fechas</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsScreen;