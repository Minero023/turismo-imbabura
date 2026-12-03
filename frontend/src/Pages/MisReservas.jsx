import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

function MisReservas({ usuario }) {
  const [reservas, setReservas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCargando(false);
      return;
    }

    fetch('http://localhost:3000/mis-reservas', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setReservas(data);
      })
      .finally(() => setCargando(false));
  }, []);

  if (!usuario) {
    return (
      <div className="text-center text-white my-5">
        <p>Debes iniciar sesión para ver tus reservas.</p>
        <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
      </div>
    );
  }

  return (
    <div className="my-4 text-white">
      <h2 className="mb-3">Mis Reservas</h2>
      {cargando ? (
        <p>Cargando historial...</p>
      ) : reservas.length === 0 ? (
        <div className="card bg-dark border-secondary p-4">
          <p className="mb-3">Aún no tienes reservas registradas con {usuario.email}.</p>
          <Link to="/tours" className="btn btn-primary w-auto align-self-start">Explorar tours</Link>
        </div>
      ) : (
        <div className="row g-3">
          {reservas.map((res) => (
            <div key={res.id} className="col-md-6">
              <div className="card bg-dark text-white border-secondary p-3 h-100">
                <div className="d-flex justify-content-between align-items-start">
                  <h3 className="h5 text-info">{res.tours?.nombre || `Tour #${res.tour_id}`}</h3>
                  <span className="badge bg-success">Pagado</span>
                </div>
                <p className="small mb-1">Cantón: {res.tours?.canton || 'Imbabura'}</p>
                <p className="small mb-1">Fecha: <strong>{res.fecha}</strong> | Personas: <strong>{res.personas}</strong></p>
                <p className="mb-0 text-info fw-bold">Total: ${Number(res.total).toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MisReservas;