import { useState, useEffect } from 'react';

function GestionReservas() {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState(null);
  const [mensajeExito, setMensajeExito] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');

    fetch('http://localhost:3000/admin/reservas', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.mensaje || 'Error al cargar reservas');
        setReservas(data);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const handleDarDeBaja = async (reserva) => {
    const nombreTour = reserva.tours?.nombre || `Tour #${reserva.tour_id}`;
    const confirmar = window.confirm(
      `¿Seguro que deseas dar de baja la reserva #${reserva.id} de ${reserva.nombre}?\nSe devolverán ${reserva.personas} cupo(s) a "${nombreTour}".`
    );

    if (!confirmar) return;

    setError('');
    setMensajeExito('');
    setProcesandoId(reserva.id);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/admin/reservas/${reserva.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'No se pudo dar de baja la reserva');

      // Quitar la reserva de la lista en pantalla
      setReservas((prev) => prev.filter((item) => item.id !== reserva.id));
      setMensajeExito(data.mensaje);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section className="my-4 text-white">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h1 className="h2 fw-bold mb-1">Gestión de Reservas</h1>
          <p className="text-info small mb-0">
            Administra las reservas activas y libera cupos en caso de cancelación.
          </p>
        </div>
        <span className="badge bg-primary fs-6">Total: {reservas.length}</span>
      </div>

      {mensajeExito && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {mensajeExito}
          <button
            type="button"
            className="btn-close"
            aria-label="Cerrar"
            onClick={() => setMensajeExito('')}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <p>Cargando reservas del sistema...</p>
      ) : reservas.length === 0 ? (
        <div className="card bg-dark border-secondary p-4">
          <p className="mb-0">No hay reservas registradas en el sistema actualmente.</p>
        </div>
      ) : (
        <div className="card bg-dark border-secondary shadow overflow-hidden">
          <div className="table-responsive">
            <table className="table table-dark table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Turista</th>
                  <th>Tour</th>
                  <th>Fecha</th>
                  <th>Cupos</th>
                  <th>Total</th>
                  <th className="text-end">Acción</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map((res) => (
                  <tr key={res.id}>
                    <td className="fw-bold text-info">#{res.id}</td>
                    <td>
                      <div>{res.nombre}</div>
                      <small className="text-secondary">{res.correo}</small>
                    </td>
                    <td>
                      <div>{res.tours?.nombre || `Tour #${res.tour_id}`}</div>
                      <small className="text-info">{res.tours?.canton}</small>
                    </td>
                    <td>{res.fecha}</td>
                    <td>
                      <span className="badge bg-secondary">{res.personas} pers.</span>
                    </td>
                    <td className="fw-semibold">${Number(res.total).toFixed(2)}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        disabled={procesandoId === res.id}
                        onClick={() => handleDarDeBaja(res)}
                      >
                        {procesandoId === res.id ? 'Procesando...' : 'Dar de baja'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default GestionReservas;