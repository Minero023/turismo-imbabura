function MensajeAlerta({ tipo = 'info', texto }) {
  if (!texto) return null;

  const clases = {
    info: 'alert-info',
    error: 'alert-danger',
    exito: 'alert-success'
  };

  return (
    <div className={`alert ${clases[tipo] || 'alert-info'} fw-semibold`} role="alert">
      {texto}
    </div>
  );
}

export default MensajeAlerta;