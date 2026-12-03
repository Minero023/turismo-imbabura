import { Link } from 'react-router-dom';

function Inicio({ usuario }) {
  const esAdmin = usuario?.email === 'admin@tienda.com';
  return (
    <section className="py-4">
      <div className="p-4 p-md-5 rounded-3 tarjeta-oscura text-center">
        <h1 className="display-5 fw-bold mb-3">Descubre la magia de Imbabura</h1>
        <p className="lead mb-4">
          Somos una agencia de turismo comunitario en Ibarra. Explora lagunas, cascadas,
          mercados artesanales y montañas con guías locales certificados.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-3">
          <Link to="/tours" className="btn btn-primary btn-lg">
            Explorar tours disponibles
          </Link>
          {esAdmin && (
            <Link to="/nuevo" className="btn btn-outline-light">
              Registrar nuevo tour
            </Link>
          )}
        </div>
      </div>

      <section className="row g-4 mt-4">
        <div className="col-md-4">
          <article className="p-4 rounded-3 tarjeta-oscura h-100">
            <h2 className="h5 fw-bold text-info">Atractivos reales</h2>
            <p className="mb-0 small">
              Rutas en Ibarra, Otavalo, Cotacachi y Antonio Ante con información actualizada de cupos y precios.
            </p>
          </article>
        </div>
        <div className="col-md-4">
          <article className="p-4 rounded-3 tarjeta-oscura h-100">
            <h2 className="h5 fw-bold text-info">Reserva inmediata</h2>
            <p className="mb-0 small">
              Calcula el total a pagar al instante y asegura tu cupo sin llamadas ni demoras.
            </p>
          </article>
        </div>
        <div className="col-md-4">
          <article className="p-4 rounded-3 tarjeta-oscura h-100">
            <h2 className="h5 fw-bold text-info">Turismo accesible</h2>
            <p className="mb-0 small">
              Plataforma diseñada para usarse desde celular o computadora y totalmente navegable con teclado.
            </p>
          </article>
        </div>
      </section>
    </section>
  );
}

export default Inicio;