import './App.css';
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Encabezado from './components/Encabezado.jsx';
import PiePagina from './components/PiePagina.jsx';
import Inicio from './Pages/Inicio.jsx';
import Tours from './Pages/Tours.jsx';
import DetalleTour from './Pages/DetalleTour.jsx';
import Reserva from './Pages/Reserva.jsx';
import NuevoTour from './Pages/NuevoTour.jsx';
import Login from './Pages/Login.jsx';
import MisReservas from './Pages/MisReservas.jsx';
import NoEncontrado from './Pages/NoEncontrado.jsx';
import GestionReservas from './Pages/GestionReservas.jsx';

function App() {
  const [usuario, setUsuario] = useState(null);
  const esAdmin = usuario?.email === 'admin@tienda.com';

  // Restaura la sesión si existe un token válido en localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('http://localhost:3000/auth/perfil', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setUsuario(data.user))
      .catch(() => {
        localStorage.removeItem('token');
        setUsuario(null);
      });
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    setUsuario(null);
  };

  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Encabezado usuario={usuario} cerrarSesion={cerrarSesion} />
        <main className="container flex-grow-1">
          <Routes>
            <Route path="/" element={<Inicio usuario={usuario} />} />
            <Route path="/tours" element={<Tours />} />
            <Route path="/tour/:id" element={<DetalleTour />} />
            <Route path="/reserva/:id" element={<Reserva usuario={usuario} />} />
            <Route path="/login" element={<Login setUsuario={setUsuario} />} />
            <Route path="/mis-reservas" element={<MisReservas usuario={usuario} />} />
            <Route
              path="/nuevo"
              element={
                !usuario ? (
                  <Navigate to="/login" state={{ desde: '/nuevo' }} replace />
                ) : esAdmin ? (
                  <NuevoTour />
                ) : (
                  <Navigate to="/tours" replace />
                )
              }
            />
            <Route
              path="/admin/reservas"
              element={
                !usuario ? (
                  <Navigate to="/login" state={{ desde: '/admin/reservas' }} replace />
                ) : esAdmin ? (
                  <GestionReservas />
                ) : (
                  <Navigate to="/tours" replace />
                )
              }
            />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </main>
        <PiePagina />
      </div>
    </BrowserRouter>
  );
}

export default App;