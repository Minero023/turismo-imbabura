import { NavLink, Link, useNavigate } from 'react-router-dom';

function Encabezado({ usuario, cerrarSesion }) {
  const navigate = useNavigate();
  const esAdmin = usuario?.email === 'admin@tienda.com';

  const claseEnlace = ({ isActive }) =>
    isActive
      ? 'btn btn-sm nav-link-activo m-1'
      : 'btn btn-sm btn-outline-light m-1';

  const handleSalir = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <header className="bg-barra py-3 mb-4">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
        <Link to="/" className="text-white text-decoration-none fs-4 fw-bold">
          Turismo Imbabura
        </Link>
        <nav aria-label="Navegación principal" className="d-flex flex-wrap align-items-center justify-content-center">
          <NavLink to="/" end className={claseEnlace}>
            Inicio
          </NavLink>
          <NavLink to="/tours" className={claseEnlace}>
            Tours
          </NavLink>

          {usuario ? (
            <>
              <NavLink to="/mis-reservas" className={claseEnlace}>
                Mis reservas
              </NavLink>

              {esAdmin && (
              <>
                <NavLink to="/nuevo" className={claseEnlace}>
                  Registrar tour
                </NavLink>
                <NavLink to="/admin/reservas" className={claseEnlace}>
                  Gestionar reservas
                </NavLink>
              </>
            )}
              
              <span className="text-info small mx-2">
                Hola, {usuario.user_metadata?.nombre || usuario.email}
              </span>
              <button onClick={handleSalir} className="btn btn-sm btn-outline-danger m-1">
                Salir
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn btn-sm btn-primary m-1">
              Iniciar sesión
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Encabezado;