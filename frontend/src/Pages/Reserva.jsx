import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import MensajeAlerta from '../components/MensajeAlerta.jsx';

const API_URL = 'http://localhost:3000';

function Reserva() {
  const { id } = useParams();
  const [tour, setTour] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [fecha, setFecha] = useState('');
  const [personas, setPersonas] = useState(1);

  const [errores, setErrores] = useState({});
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function cargarTour() {
      setCargando(true);
      try {
        const res = await fetch(`${API_URL}/tours/${id}`);
        if (!res.ok) throw new Error('No se encontró el tour para reservar.');
        const datos = await res.json();
        setTour(datos);
      } catch (err) {
        setErrorCarga(err.message);
      } finally {
        setCargando(false);
      }
    }
    cargarTour();
  }, [id]);

  function validarFormulario() {
    const nuevosErrores = {};
    const hoy = new Date().toISOString().split('T')[0];
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const personasNum = parseInt(personas, 10);

    if (!nombre.trim()) {
      nuevosErrores.nombre = 'Ingresa tu nombre completo.';
    }
    if (!correo.trim() || !regexCorreo.test(correo.trim())) {
      nuevosErrores.correo = 'Ingresa un correo electrónico válido.';
    }
    if (!fecha) {
      nuevosErrores.fecha = 'Selecciona una fecha para el tour.';
    } else if (fecha < hoy) {
      nuevosErrores.fecha = 'La fecha no puede ser anterior al día de hoy.';
    }
    if (isNaN(personasNum) || personasNum < 1) {
      nuevosErrores.personas = 'Debe reservar al menos para 1 persona.';
    } else if (tour && personasNum > tour.cupos) {
      nuevosErrores.personas = `Solo quedan ${tour.cupos} cupos disponibles.`;
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarEnvio(e) {
    e.preventDefault();
    setMensajeExito('');
    setMensajeError('');

    if (!validarFormulario()) return;

    setEnviando(true);
    try {
      const res = await fetch(`${API_URL}/reservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tour_id: tour.id,
          nombre: nombre.trim(),
          correo: correo.trim(),
          fecha,
          personas: parseInt(personas, 10)
        })
      });

      const datos = await res.json();
      if (!res.ok) {
        throw new Error(datos.mensaje || 'No se pudo completar la reserva.');
      }

      const totalPagado = (Number(tour.precio) * parseInt(personas, 10)).toFixed(2);
      setMensajeExito(
        `Reserva confirmada para ${nombre.trim()}. Total a pagar: $${totalPagado}. Cupos restantes: ${datos.cupos_restantes}.`
      );
      setTour({ ...tour, cupos: datos.cupos_restantes });

      // Limpiar formulario tras éxito
      setNombre('');
      setCorreo('');
      setFecha('');
      setPersonas(1);
      setErrores({});
    } catch (err) {
      setMensajeError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <section>
        <h1 className="mb-3">Reservar tour</h1>
        <MensajeAlerta tipo="info" texto="Cargando datos del tour..." />
      </section>
    );
  }

  if (errorCarga || !tour) {
    return (
      <section>
        <h1 className="mb-3">Reservar tour</h1>
        <MensajeAlerta tipo="error" texto={errorCarga || 'Tour no disponible.'} />
        <Link to="/tours" className="btn btn-outline-light">
          Volver a tours
        </Link>
      </section>
    );
  }

  const personasValidas = Math.max(1, parseInt(personas, 10) || 1);
  const totalCalculado = (Number(tour.precio) * personasValidas).toFixed(2);

  return (
    <section className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <div className="card tarjeta-oscura p-4 shadow">
          <h1 className="h2 fw-bold mb-2">Reservar tour</h1>
          <p className="text-info fw-semibold mb-1">{tour.nombre} ({tour.canton})</p>
          <p className="small mb-4">
            Precio por persona: <strong>${Number(tour.precio).toFixed(2)}</strong> | Cupos disponibles:{' '}
            <strong>{tour.cupos}</strong>
          </p>

          <MensajeAlerta tipo="exito" texto={mensajeExito} />
          <MensajeAlerta tipo="error" texto={mensajeError} />

          <form onSubmit={manejarEnvio} noValidate>
            <div className="mb-3">
              <label htmlFor="reserva-nombre" className="form-label fw-semibold">
                Nombre completo
              </label>
              <input
                id="reserva-nombre"
                type="text"
                className={`form-control ${errores.nombre ? 'is-invalid' : ''}`}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              {errores.nombre && <div className="invalid-feedback">{errores.nombre}</div>}
            </div>

            <div className="mb-3">
              <label htmlFor="reserva-correo" className="form-label fw-semibold">
                Correo electrónico
              </label>
              <input
                id="reserva-correo"
                type="email"
                className={`form-control ${errores.correo ? 'is-invalid' : ''}`}
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
              />
              {errores.correo && <div className="invalid-feedback">{errores.correo}</div>}
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label htmlFor="reserva-fecha" className="form-label fw-semibold">
                  Fecha del tour
                </label>
                <input
                  id="reserva-fecha"
                  type="date"
                  className={`form-control ${errores.fecha ? 'is-invalid' : ''}`}
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
                {errores.fecha && <div className="invalid-feedback">{errores.fecha}</div>}
              </div>

              <div className="col-md-6">
                <label htmlFor="reserva-personas" className="form-label fw-semibold">
                  Número de personas
                </label>
                <input
                  id="reserva-personas"
                  type="number"
                  min="1"
                  max={tour.cupos}
                  className={`form-control ${errores.personas ? 'is-invalid' : ''}`}
                  value={personas}
                  onChange={(e) => setPersonas(e.target.value)}
                />
                {errores.personas && <div className="invalid-feedback">{errores.personas}</div>}
              </div>
            </div>

            <div className="p-3 rounded bg-dark border border-secondary mb-4 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Total a pagar:</span>
              <span className="fs-4 fw-bold text-info">${totalCalculado}</span>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={enviando || tour.cupos <= 0}
              >
                {enviando ? 'Procesando reserva...' : 'Confirmar reserva'}
              </button>
              <Link to={`/tour/${tour.id}`} className="btn btn-outline-light">
                Volver al detalle
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default Reserva;