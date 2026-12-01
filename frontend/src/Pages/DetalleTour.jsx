import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import MensajeAlerta from '../components/MensajeAlerta.jsx';

const API_URL = 'http://localhost:3000';

function DetalleTour() {
  const { id } = useParams();
  const [tour, setTour] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function obtenerDetalle() {
      setCargando(true);
      setError('');
      try {
        const respuesta = await fetch(`${API_URL}/tours/${id}`);
        if (respuesta.status === 404) {
          throw new Error('El tour solicitado no existe.');
        }
        if (!respuesta.ok) {
          throw new Error('Error al cargar el detalle del tour.');
        }
        const datos = await respuesta.json();
        setTour(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }
    obtenerDetalle();
  }, [id]);

  if (cargando) {
    return (
      <section>
        <h1 className="mb-3">Detalle del tour</h1>
        <MensajeAlerta tipo="info" texto="Cargando información del tour..." />
      </section>
    );
  }

  if (error || !tour) {
    return (
      <section>
        <h1 className="mb-3">Tour no encontrado</h1>
        <MensajeAlerta tipo="error" texto={error || 'No se encontró el tour.'} />
        <Link to="/tours" className="btn btn-outline-light mt-2">
          Volver al catálogo de tours
        </Link>
      </section>
    );
  }

  const sinCupos = tour.cupos <= 0;

  return (
    <section>
      <article className="card tarjeta-oscura shadow">
        <div className="row g-0">
          {tour.imagen && (
            <div className="col-md-5">
              <img
                src={tour.imagen}
                alt={`Vista panorámica de ${tour.nombre} en el cantón ${tour.canton}`}
                className="img-fluid h-100 w-100 rounded-start"
                style={{ objectFit: 'cover', minHeight: '280px' }}
              />
            </div>
          )}
          <div className={tour.imagen ? 'col-md-7' : 'col-12'}>
            <div className="card-body p-4">
              <span className="badge bg-primary text-uppercase mb-2">{tour.tipo}</span>
              <h1 className="h2 fw-bold mb-2">{tour.nombre}</h1>
              <p className="text-info fw-semibold mb-3">Cantón: {tour.canton}</p>

              <h2 className="h5 fw-bold">Descripción</h2>
              <p className="mb-4">{tour.descripcion}</p>

              <div className="p-3 rounded bg-dark border border-secondary mb-4">
                <p className="mb-1 fs-4 fw-bold">Precio por persona: ${Number(tour.precio).toFixed(2)}</p>
                <p className={`mb-0 fw-semibold ${sinCupos ? 'text-danger' : 'text-warning'}`}>
                  {sinCupos ? 'Agotado: no quedan cupos disponibles' : `Cupos disponibles: ${tour.cupos}`}
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                {!sinCupos && (
                  <Link to={`/reserva/${tour.id}`} className="btn btn-primary">
                    Reservar este tour
                  </Link>
                )}
                <Link to="/tours" className="btn btn-outline-light">
                  Volver a todos los tours
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

export default DetalleTour;