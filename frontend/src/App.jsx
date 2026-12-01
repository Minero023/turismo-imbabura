import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Encabezado from './components/Encabezado.jsx';
import PiePagina from './components/PiePagina.jsx';
import Inicio from './Pages/Inicio.jsx';
import Tours from './Pages/Tours.jsx';
import DetalleTour from './Pages/DetalleTour.jsx';
import Reserva from './Pages/Reserva.jsx';
import NuevoTour from './Pages/NuevoTour.jsx';
import NoEncontrado from './Pages/NoEncontrado.jsx';

function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Encabezado />
        <main className="container flex-grow-1">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/tours" element={<Tours />} />
            <Route path="/tour/:id" element={<DetalleTour />} />
            <Route path="/reserva/:id" element={<Reserva />} />
            <Route path="/nuevo" element={<NuevoTour />} />
            <Route path="*" element={<NoEncontrado />} />
          </Routes>
        </main>
        <PiePagina />
      </div>
    </BrowserRouter>
  );
}

export default App;