import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

// --- FUNCIONES DE VALIDACIÓN DE TARJETA ---
function detectarFranquicia(numeroLimpio) {
  if (/^4/.test(numeroLimpio)) return 'Visa';
  if (/^5[1-5]/.test(numeroLimpio) || /^2[2-7]/.test(numeroLimpio)) return 'Mastercard';
  if (/^3[47]/.test(numeroLimpio)) return 'American Express';
  return 'Desconocida';
}

function cumpleAlgoritmoLuhn(numeroLimpio) {
  let suma = 0;
  let duplicar = false;

  for (let i = numeroLimpio.length - 1; i >= 0; i--) {
    let digito = parseInt(numeroLimpio[i], 10);
    if (duplicar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    suma += digito;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
}

function validarDatosTarjeta(numTarjeta, expiracion, cvv) {
  const limpio = numTarjeta.replace(/\s+/g, '');
  const franquicia = detectarFranquicia(limpio);

  if (!/^\d+$/.test(limpio)) {
    return 'El número de tarjeta solo debe contener dígitos.';
  }

  const longitudEsperada = franquicia === 'American Express' ? 15 : 16;
  if (limpio.length !== longitudEsperada) {
    return `La tarjeta ${franquicia !== 'Desconocida' ? franquicia : ''} debe tener ${longitudEsperada} dígitos.`;
  }

  if (franquicia === 'Desconocida') {
    return 'Solo se aceptan tarjetas Visa, Mastercard o American Express.';
  }

  if (!cumpleAlgoritmoLuhn(limpio)) {
    return 'El número de tarjeta no es válido (error de verificación).';
  }

  // Validar formato MM/AA y que no esté vencida
  const matchFecha = expiracion.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!matchFecha) {
    return 'Ingresa una fecha de vencimiento válida en formato MM/AA.';
  }

  const mes = parseInt(matchFecha[1], 10);
  const anio = 2000 + parseInt(matchFecha[2], 10);
  const hoy = new Date();
  const mesActual = hoy.getMonth() + 1;
  const anioActual = hoy.getFullYear();

  if (anio < anioActual || (anio === anioActual && mes < mesActual)) {
    return 'La tarjeta se encuentra vencida.';
  }

  // Validar CVV
  const longitudCvv = franquicia === 'American Express' ? 4 : 3;
  if (!new RegExp(`^\\d{${longitudCvv}}$`).test(cvv)) {
    return `El código CVV debe tener ${longitudCvv} dígitos numéricos.`;
  }

  return null; // Sin errores
}

function Reserva({ usuario }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tour, setTour] = useState(null);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [fecha, setFecha] = useState('');
  const [personas, setPersonas] = useState(1);

  // Estados de pasarela de pago
  const [mostrarPago, setMostrarPago] = useState(false);
  const [metodoPago, setMetodoPago] = useState('tarjeta');
  const [numTarjeta, setNumTarjeta] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvv, setCvv] = useState('');
  const [tarjetaVerificada, setTarjetaVerificada] = useState(false);

  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [comprobante, setComprobante] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:3000/tours/${id}`)
      .then((res) => res.json())
      .then((data) => setTour(data))
      .catch(() => setError('No se pudo cargar la información del tour'));
  }, [id]);

  useEffect(() => {
    if (usuario) {
      setNombre(usuario.user_metadata?.nombre || '');
      setCorreo(usuario.email || '');
    }
  }, [usuario]);

  if (!tour) return <p className="text-white text-center my-5">Cargando tour...</p>;

  const total = (tour.precio * personas).toFixed(2);
  const numeroLimpio = numTarjeta.replace(/\s+/g, '');
  const franquiciaActual = detectarFranquicia(numeroLimpio);

  // Formateo automático: bloques de 4 dígitos
  const handleCambioTarjeta = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formateado = soloDigitos.replace(/(.{4})/g, '$1 ').trim();
    setNumTarjeta(formateado);
    setTarjetaVerificada(false);
    setError('');
  };

  // Formateo automático: MM/AA
  const handleCambioExpiracion = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (soloDigitos.length >= 3) {
      setExpiracion(`${soloDigitos.slice(0, 2)}/${soloDigitos.slice(2)}`);
    } else {
      setExpiracion(soloDigitos);
    }
    setTarjetaVerificada(false);
    setError('');
  };

  const handleCambioCvv = (e) => {
    const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCvv(soloDigitos);
    setTarjetaVerificada(false);
    setError('');
  };

  const handleValidarYAgregarTarjeta = () => {
    const errorValidacion = validarDatosTarjeta(numTarjeta, expiracion, cvv);
    if (errorValidacion) {
      setError(errorValidacion);
      setTarjetaVerificada(false);
      return;
    }
    setError('');
    setTarjetaVerificada(true);
  };

  const abrirPasarelaPago = (e) => {
    e.preventDefault();
    setError('');

    if (!usuario) {
      navigate('/login', { state: { desde: `/reserva/${id}` } });
      return;
    }

    if (!fecha) {
      setError('Selecciona una fecha para el tour');
      return;
    }

    setMostrarPago(true);
  };

  const procesarPagoYReservar = async (e) => {
    e.preventDefault();
    setError('');

    // Restricción obligatoria si elige tarjeta
    if (metodoPago === 'tarjeta') {
      const errorValidacion = validarDatosTarjeta(numTarjeta, expiracion, cvv);
      if (errorValidacion) {
        setError(errorValidacion);
        setTarjetaVerificada(false);
        return;
      }
    }

    setProcesando(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:3000/reservas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          tour_id: tour.id,
          nombre,
          correo,
          fecha,
          personas,
          metodo_pago: metodoPago,
          ultimos_digitos: metodoPago === 'tarjeta' ? numeroLimpio.slice(-4) : null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al procesar la reserva');

      setComprobante(data.reserva);
      setMostrarPago(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  if (comprobante) {
    return (
      <div className="row justify-content-center my-4">
        <div className="col-12 col-md-7">
          <div className="card bg-dark text-white border-success p-4 shadow">
            <span className="badge bg-success w-auto align-self-start mb-2">Pago aprobado</span>
            <h2 className="h3">¡Reserva confirmada!</h2>
            <p className="text-info mb-3">{tour.nombre}</p>
            <ul className="list-group list-group-flush mb-4">
              <li className="list-group-item bg-dark text-white border-secondary">
                <strong>Código de reserva:</strong> #{comprobante.id}
              </li>
              <li className="list-group-item bg-dark text-white border-secondary">
                <strong>Titular:</strong> {comprobante.nombre} ({comprobante.correo})
              </li>
              <li className="list-group-item bg-dark text-white border-secondary">
                <strong>Fecha y cupos:</strong> {comprobante.fecha} — {comprobante.personas} persona(s)
              </li>
              {metodoPago === 'tarjeta' && (
                <li className="list-group-item bg-dark text-white border-secondary">
                  <strong>Método:</strong> {franquiciaActual} terminada en •••• {numeroLimpio.slice(-4)}
                </li>
              )}
              <li className="list-group-item bg-dark text-info border-secondary fs-5">
                <strong>Total pagado:</strong> ${Number(comprobante.total).toFixed(2)}
              </li>
            </ul>
            <div className="d-flex gap-2">
              <Link to="/mis-reservas" className="btn btn-primary">Ver mis reservas</Link>
              <Link to="/tours" className="btn btn-outline-light">Explorar más tours</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="row justify-content-center my-4">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card bg-dark text-white border-secondary p-4 shadow">
          <h2 className="h3 mb-1">Reservar tour</h2>
          <p className="text-info mb-1">{tour.nombre} ({tour.canton})</p>
          <p className="small mb-3">
            Precio por persona: <strong>${Number(tour.precio).toFixed(2)}</strong> | Cupos disponibles: <strong>{tour.cupos}</strong>
          </p>

          {!usuario && (
            <div className="alert alert-info d-flex justify-content-between align-items-center">
              <span className="small">Inicia sesión para autocompletar tus datos y pagar en línea.</span>
              <button
                type="button"
                className="btn btn-sm btn-primary ms-2"
                onClick={() => navigate('/login', { state: { desde: `/reserva/${id}` } })}
              >
                Ingresar
              </button>
            </div>
          )}

          {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}

          {!mostrarPago ? (
            <form onSubmit={abrirPasarelaPago}>
              <div className="mb-3">
                <label className="form-label">Nombre completo</label>
                <input
                  type="text"
                  className="form-control"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  readOnly={Boolean(usuario)}
                  required
                />
              </div>

              <div className="row mb-3">
                <div className="col-md-6 mb-2 mb-md-0">
                  <label className="form-label">Fecha del tour</label>
                  <input
                    type="date"
                    className="form-control"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Número de personas</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    max={tour.cupos}
                    value={personas}
                    onChange={(e) => setPersonas(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="p-3 mb-3 rounded border border-secondary d-flex justify-content-between align-items-center">
                <span>Total a pagar:</span>
                <span className="fs-4 fw-bold text-info">${total}</span>
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary">
                  {usuario ? 'Continuar al pago en línea' : 'Iniciar sesión para reservar'}
                </button>
                <Link to={`/tour/${tour.id}`} className="btn btn-outline-light">
                  Volver al detalle
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={procesarPagoYReservar}>
              <h3 className="h5 text-info mb-3">Pasarela de Pago Simulada</h3>

              <div className="mb-3">
                <label className="form-label">Método de pago</label>
                <select
                  className="form-select"
                  value={metodoPago}
                  onChange={(e) => {
                    setMetodoPago(e.target.value);
                    setError('');
                  }}
                >
                  <option value="tarjeta">Tarjeta de Crédito / Débito</option>
                  <option value="transferencia">Transferencia Bancaria / Deuna!</option>
                </select>
              </div>

              {metodoPago === 'tarjeta' ? (
                <>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label mb-0">Número de tarjeta</label>
                      {numeroLimpio.length > 0 && (
                        <span className={`badge ${franquiciaActual !== 'Desconocida' ? 'bg-info text-dark' : 'bg-secondary'}`}>
                          {franquiciaActual}
                        </span>
                      )}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-control"
                      placeholder="4532 0151 1283 0366"
                      value={numTarjeta}
                      onChange={handleCambioTarjeta}
                      required
                    />
                  </div>

                  <div className="row mb-3">
                    <div className="col-6">
                      <label className="form-label">Vencimiento (MM/AA)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className="form-control"
                        placeholder="12/28"
                        value={expiracion}
                        onChange={handleCambioExpiracion}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label">CVV</label>
                      <input
                        type="password"
                        inputMode="numeric"
                        className="form-control"
                        placeholder="123"
                        value={cvv}
                        onChange={handleCambioCvv}
                        required
                      />
                    </div>
                  </div>

                  {/* Botón explícito para validar y agregar la tarjeta */}
                  <div className="mb-3">
                    {!tarjetaVerificada ? (
                      <button
                        type="button"
                        className="btn btn-outline-info w-100"
                        onClick={handleValidarYAgregarTarjeta}
                      >
                        Validar y agregar tarjeta
                      </button>
                    ) : (
                      <div className="alert alert-success py-2 mb-0 small">
                        Tarjeta <strong>{franquiciaActual} •••• {numeroLimpio.slice(-4)}</strong> validada y lista para el cobro.
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="alert alert-secondary small">
                  Se generará un comprobante instantáneo vinculado a tu cuenta <strong>{correo}</strong>.
                </div>
              )}

              <div className="p-3 mb-3 rounded border border-info d-flex justify-content-between align-items-center">
                <span>Monto a debitar:</span>
                <span className="fs-4 fw-bold text-info">${total}</span>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-success"
                  disabled={procesando || (metodoPago === 'tarjeta' && !tarjetaVerificada)}
                >
                  {procesando ? 'Verificando pago...' : `Pagar $${total} y confirmar`}
                </button>
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={() => {
                    setMostrarPago(false);
                    setError('');
                  }}
                >
                  Atrás
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reserva;