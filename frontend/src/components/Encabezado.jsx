import { NavLink, Link } from 'react-router-dom';

function Encabezado() {
  const claseEnlace = ({ isActive }) =>
    isActive
      ? 'btn btn-sm nav-link-activo m-1'
      : 'btn btn-sm btn-outline-light m-1';

  return (
    <header className="bg-barra py-3 mb-4">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <Link to="/" className="text-white text-decoration-none fs-4 fw-bold">
          Turismo Imbabura
        </Link>
        <nav aria-label="Navegación principal" className="d-flex flex-wrap justify-content-center">
          <NavLink to="/" end className={claseEnlace}>
            Inicio
          </NavLink>
          <NavLink to="/tours" className={claseEnlace}>
            Tours
          </NavLink>
          <NavLink to="/nuevo" className={claseEnlace}>
            Registrar tour
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Encabezado;