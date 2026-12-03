import { useState } from 'react';
import { Link } from 'react-router-dom';
import MensajeAlerta from '../components/MensajeAlerta.jsx';

const API_URL = 'http://localhost:3000';

function NuevoTour() {
  const [nombre, setNombre] = useState('');
  const [canton, setCanton] = useState('');
  const [tipo, setTipo] = useState('');
  const [precio, setPrecio] = useState('');
  const [cupos, setCupos] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState('');

  const [errores, setErrores] = useState({});
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function validar() {
    const nuevosErrores = {};
    if (!nombre.trim()) nuevosErrores.nombre = 'El nombre del tour es obligatorio.';
    if (!canton.trim()) nuevosErrores.canton = 'Selecciona o ingresa el cantón.';
    if (!tipo) nuevosErrores.tipo = 'Selecciona el tipo de atractivo.';
    if (precio === '' || Number(precio) < 0) nuevosErrores.precio = 'Ingresa un precio válido.';
    if (cupos === '' || parseInt(cupos, 10) < 1) nuevosErrores.cupos = 'Ingresa al menos 1 cupo.';
    if (!descripcion.trim()) nuevosErrores.descripcion = 'La descripción es obligatoria.';

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarEnvio(e) {
    e.preventDefault();
    setMensajeExito('');
    setMensajeError('');

    if (!validar()) return;

    setEnviando(true);
    try {
      // 1. Obtenemos el token guardado al iniciar sesión
      const token = localStorage.getItem('token');

      const res = await fetch(`${API_URL}/tours`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 2. Enviamos el token para que el backend verifique que es admin@tienda.com
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nombre: nombre.trim(),
          canton: canton.trim(),
          tipo,
          precio: Number(precio),
          cupos: parseInt(cupos, 10),
          descripcion: descripcion.trim(),
          imagen: imagen.trim() || null
        })
      });

      const datos = await res.json();
      if (!res.ok) {
        throw new Error(datos.mensaje || 'Error al registrar el tour.');
      }

      setMensajeExito(`Tour "${datos.tour.nombre}" registrado con éxito.`);
      setNombre('');
      setCanton('');
      setTipo('');
      setPrecio('');
      setCupos('');
      setDescripcion('');
      setImagen('');
      setErrores({});
    } catch (err) {
      setMensajeError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="card tarjeta-oscura p-4 shadow">
          <h1 className="h2 fw-bold mb-3">Registrar nuevo tour</h1>

          <MensajeAlerta tipo="exito" texto={mensajeExito} />
          <MensajeAlerta tipo="error" texto={mensajeError} />

          <form onSubmit={manejarEnvio} noValidate>
            <div className="mb-3">
              <label htmlFor="tour-nombre" className="form-label fw-semibold">
                Nombre del tour
              </label>
              <input
                id="tour-nombre"
                type="text"
                className={`form-control ${errores.nombre ? 'is-invalid' : ''}`}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="tour-canton" className="form-label fw-semibold">
                  Cantón
                </label>
                <select
                  id="tour-canton"
                  className={`form-select ${errores.canton ? 'is-invalid' : ''}`}
                  value={canton}
                  onChange={(e) => setCanton(e.target.value)}
                >
                  <option value="">Seleccione un cantón...</option>
                  <option value="Ibarra">Ibarra</option>
                  <option value="Otavalo">Otavalo</option>
                  <option value="Cotacachi">Cotacachi</option>
                  <option value="Antonio Ante">Antonio Ante</option>
                  <option value="Pimampiro">Pimampiro</option>
                  <option value="Urcuquí">Urcuquí</option>
                </select>
                {errores.canton && <div className="invalid-feedback">{errores.canton}</div>}
              </div>

              <div className="col-md-6">
                <label htmlFor="tour-tipo" className="form-label fw-semibold">
                  Tipo de atractivo
                </label>
                <select
                  id="tour-tipo"
                  className={`form-select ${errores.tipo ? 'is-invalid' : ''}`}
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                >
                  <option value="">Seleccione un tipo...</option>
                  <option value="lago">Lago</option>
                  <option value="cascada">Cascada</option>
                  <option value="mercado">Mercado</option>
                  <option value="montaña">Montaña</option>
                </select>
                {errores.tipo && <div className="invalid-feedback">{errores.tipo}</div>}
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label htmlFor="tour-precio" className="form-label fw-semibold">
                  Precio por persona (USD)
                </label>
                <input
                  id="tour-precio"
                  type="number"
                  step="0.01"
                  min="0"
                  className={`form-control ${errores.precio ? 'is-invalid' : ''}`}
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                />
                {errores.precio && <div className="invalid-feedback">{errores.precio}</div>}
              </div>

              <div className="col-md-6">
                <label htmlFor="tour-cupos" className="form-label fw-semibold">
                  Cupos disponibles
                </label>
                <input
                  id="tour-cupos"
                  type="number"
                  min="1"
                  className={`form-control ${errores.cupos ? 'is-invalid' : ''}`}
                  value={cupos}
                  onChange={(e) => setCupos(e.target.value)}
                />
                {errores.cupos && <div className="invalid-feedback">{errores.cupos}</div>}
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="tour-descripcion" className="form-label fw-semibold">
                Descripción del tour
              </label>
              <textarea
                id="tour-descripcion"
                rows="3"
                className={`form-control ${errores.descripcion ? 'is-invalid' : ''}`}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
              {errores.descripcion && <div className="invalid-feedback">{errores.descripcion}</div>}
            </div>

            <div className="mb-4">
              <label htmlFor="tour-imagen" className="form-label fw-semibold">
                URL de imagen (opcional)
              </label>
              <input
                id="tour-imagen"
                type="url"
                className="form-control"
                placeholder="https://ejemplo.com/foto-tour.jpg"
                value={imagen}
                onChange={(e) => setImagen(e.target.value)}
              />
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button type="submit" className="btn btn-primary" disabled={enviando}>
                {enviando ? 'Guardando tour...' : 'Registrar tour'}
              </button>
              <Link to="/tours" className="btn btn-outline-light">
                Ver catálogo de tours
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default NuevoTour;