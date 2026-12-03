import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Login({ setUsuario }) {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  // Si venía de /reserva/1 o /nuevo, vuelve allá; si no, va a /tours
  const rutaDestino = location.state?.desde || '/tours';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    const url = esRegistro
      ? 'http://localhost:3000/auth/registro'
      : 'http://localhost:3000/auth/login';

    const body = esRegistro
      ? { nombre, email, password }
      : { email, password };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.mensaje || 'No se pudo completar la operación');
      }

      // Tu lógica exacta de sesión con el token de Supabase:
      localStorage.setItem('token', data.session.access_token);
      setUsuario(data.user);
      setNombre('');
      setEmail('');
      setPassword('');

      // Si es el administrador, lo enviamos directo a registrar tours
      if (data.user.email === 'admin@tienda.com') {
        navigate('/nuevo');
      } else {
        navigate(rutaDestino);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="row justify-content-center my-4">
      <div className="col-12 col-md-6 col-lg-5">
        <div className="card bg-dark text-white border-secondary shadow p-4">
          <div className="btn-group w-100 mb-4" role="group" aria-label="Modo de acceso">
            <button
              type="button"
              className={`btn ${!esRegistro ? 'btn-primary' : 'btn-outline-light'}`}
              onClick={() => { setEsRegistro(false); setError(''); }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={`btn ${esRegistro ? 'btn-primary' : 'btn-outline-light'}`}
              onClick={() => { setEsRegistro(true); setError(''); }}
            >
              Crear cuenta
            </button>
          </div>

          <h2 className="h4 mb-2">
            {esRegistro ? 'Crea tu cuenta de viajero' : 'Bienvenido de nuevo'}
          </h2>
          <p className="text-info small mb-4">
            {esRegistro
              ? 'Guarda tus datos para reservar tours más rápido y pagar en línea de forma segura.'
              : 'Ingresa para gestionar tus reservas o administrar tours en Imbabura.'}
          </p>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {esRegistro && (
              <div className="mb-3">
                <label htmlFor="nombre" className="form-label">Nombre completo</label>
                <input
                  id="nombre"
                  type="text"
                  className="form-control"
                  placeholder="Ej. Fausto Liquinchana"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="mb-3">
              <label htmlFor="email" className="form-label">Correo electrónico</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="form-label">Contraseña</label>
              <input
                id="password"
                type="password"
                className="form-control"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 fw-semibold"
              disabled={cargando}
            >
              {cargando
                ? 'Procesando...'
                : esRegistro
                ? 'Registrarme y continuar'
                : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;