import { Link } from 'react-router-dom';

function TarjetaTour({ tour }) {
  const sinCupos = tour.cupos <= 0;

  return (
    <article className="card tarjeta-oscura h-100 shadow-sm">
      {tour.imagen && (
        <img
          src={tour.imagen}
          alt={`Fotografía del atractivo turístico ${tour.nombre} en ${tour.canton}`}
          className="card-img-top"
          style={{ height: '200px', objectFit: 'cover' }}
        />
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="badge bg-primary text-uppercase">{tour.tipo}</span>
          <span className="small text-info fw-semibold">Cantón: {tour.canton}</span>
        </div>

        <h2 className="h5 card-title fw-bold">{tour.nombre}</h2>
        <p className="card-text small text-light opacity-75">{tour.descripcion}</p>

        <div className="mt-auto pt-3 border-top border-secondary">
          <p className="mb-1 fw-bold fs-5">Precio: ${Number(tour.precio).toFixed(2)}</p>
          <p className={`mb-3 small fw-semibold ${sinCupos ? 'text-danger' : 'text-warning'}`}>
            {sinCupos ? 'Sin cupos disponibles' : `Quedan ${tour.cupos} cupos disponibles`}
          </p>

          <div className="d-grid gap-2">
            <Link to={`/tour/${tour.id}`} className="btn btn-outline-light btn-sm">
              Ver detalle del tour
            </Link>
            {!sinCupos && (
              <Link to={`/reserva/${tour.id}`} className="btn btn-primary btn-sm">
                Reservar tour
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default TarjetaTour;