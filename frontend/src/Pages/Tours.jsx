import { useState, useEffect } from 'react';
import TarjetaTour from '../components/TarjetaTour.jsx';
import MensajeAlerta from '../components/MensajeAlerta.jsx';

const API_URL = 'http://localhost:3000';

function Tours() {
  const [tours, setTours] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  async function cargarTours(texto = '') {
    setCargando(true);
    setError('');
    try {
      const url = texto.trim()
        ? `${API_URL}/tours?buscar=${encodeURIComponent(texto.trim())}`
        : `${API_URL}/tours`;
      const respuesta = await fetch(url);
      if (!respuesta.ok) {
        throw new Error('No se pudo obtener la lista de tours.');
      }
      const datos = await respuesta.json();
      setTours(datos);
    } catch (err) {
      setError('No se pudo conectar con el servidor. Verifica que la API esté encendida.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarTours();
  }, []);

  function manejarBusqueda(e) {
    e.preventDefault();
    cargarTours(busqueda);
  }

  function limpiarBusqueda() {
    setBusqueda('');
    cargarTours('');
  }

  return (
    <section>
      <h1 className="mb-3 fw-bold">Catálogo de Tours en Imbabura</h1>

      <form onSubmit={manejarBusqueda} className="row g-2 align-items-end mb-4">
        <div className="col-12 col-md-8">
          <label htmlFor="campo-busqueda" className="form-label fw-semibold">
            Buscar por nombre o cantón
          </label>
          <input
            id="campo-busqueda"
            type="text"
            className="form-control"
            placeholder="Ejemplo: Cuicocha, Otavalo, Ibarra..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-6 col-md-2 d-grid">
          <button type="submit" className="btn btn-primary">
            Buscar tours
          </button>
        </div>
        <div className="col-6 col-md-2 d-grid">
          <button type="button" className="btn btn-outline-light" onClick={limpiarBusqueda}>
            Limpiar filtro
          </button>
        </div>
      </form>

      {cargando && <MensajeAlerta tipo="info" texto="Cargando tours disponibles..." />}
      {error && <MensajeAlerta tipo="error" texto={error} />}

      {!cargando && !error && tours.length === 0 && (
        <MensajeAlerta tipo="info" texto="No se encontraron tours que coincidan con tu búsqueda." />
      )}

      {!cargando && !error && tours.length > 0 && (
        <div className="row g-4">
          {tours.map((tour) => (
            <div className="col-12 col-md-6 col-lg-4" key={tour.id}>
              <TarjetaTour tour={tour} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Tours;