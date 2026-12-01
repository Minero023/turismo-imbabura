import { Link } from 'react-router-dom';

function NoEncontrado() {
  return (
    <section className="text-center py-5">
      <div className="p-5 rounded-3 tarjeta-oscura">
        <h1 className="display-4 fw-bold mb-3">404 - Página no encontrada</h1>
        <p className="lead mb-4">
          La dirección que buscas no existe o fue movida.
        </p>
        <Link to="/" className="btn btn-primary">
          Volver a la página de inicio
        </Link>
      </div>
    </section>
  );
}

export default NoEncontrado;