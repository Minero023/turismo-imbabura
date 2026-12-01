import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Ruta de verificación
app.get('/', (req, res) => {
  res.json({ mensaje: 'API de Turismo en Imbabura funcionando correctamente' });
});

// 1. GET /tours y GET /tours?buscar=texto
app.get('/tours', async (req, res) => {
  const buscar = req.query.buscar;
  let consulta = supabase.from('tours').select('*').order('id', { ascending: true });

  if (buscar && buscar.trim() !== '') {
    const texto = buscar.trim();
    consulta = consulta.or(`nombre.ilike.%${texto}%,canton.ilike.%${texto}%`);
  }

  const { data, error } = await consulta;
  if (error) {
    return res.status(500).json({ mensaje: 'Error al obtener los tours', detalle: error.message });
  }
  res.status(200).json(data);
});

// 2. GET /tours/:id
app.get('/tours/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ mensaje: 'El ID del tour debe ser numérico' });
  }

  const { data, error } = await supabase
    .from('tours')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    return res.status(404).json({ mensaje: 'Tour no encontrado' });
  }
  res.status(200).json(data);
});

// 3. POST /tours
app.post('/tours', async (req, res) => {
  const { nombre, canton, tipo, precio, cupos, descripcion, imagen } = req.body;

  if (
    !nombre ||
    !canton ||
    !tipo ||
    precio === undefined ||
    cupos === undefined ||
    !descripcion
  ) {
    return res.status(400).json({
      mensaje: 'Todos los campos obligatorios deben completarse (nombre, canton, tipo, precio, cupos, descripcion)'
    });
  }

  const precioNum = Number(precio);
  const cuposNum = parseInt(cupos, 10);

  if (isNaN(precioNum) || precioNum < 0 || isNaN(cuposNum) || cuposNum < 0) {
    return res.status(400).json({ mensaje: 'Precio y cupos deben ser números válidos mayores o iguales a cero' });
  }

  const { data, error } = await supabase
    .from('tours')
    .insert([{
      nombre: nombre.trim(),
      canton: canton.trim(),
      tipo: tipo.trim(),
      precio: precioNum,
      cupos: cuposNum,
      descripcion: descripcion.trim(),
      imagen: imagen ? imagen.trim() : null
    }])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ mensaje: 'Error al registrar el tour', detalle: error.message });
  }

  res.status(201).json({
    mensaje: 'Tour registrado correctamente',
    tour: data
  });
});

// 4. POST /reservas (valida datos, verifica cupos y descuenta cupos)
app.post('/reservas', async (req, res) => {
  const { tour_id, nombre, correo, fecha, personas } = req.body;

  if (!tour_id || !nombre || !correo || !fecha || !personas) {
    return res.status(400).json({ mensaje: 'Todos los campos de la reserva son obligatorios' });
  }

  const personasNum = parseInt(personas, 10);
  if (isNaN(personasNum) || personasNum < 1) {
    return res.status(400).json({ mensaje: 'El número de personas debe ser al menos 1' });
  }

  // Verificar que el tour exista
  const { data: tour, error: errorTour } = await supabase
    .from('tours')
    .select('*')
    .eq('id', tour_id)
    .single();

  if (errorTour || !tour) {
    return res.status(404).json({ mensaje: 'El tour seleccionado no existe' });
  }

  // Verificar cupos disponibles
  if (personasNum > tour.cupos) {
    return res.status(400).json({
      mensaje: `No hay suficientes cupos disponibles. Quedan ${tour.cupos} cupos.`
    });
  }

  const total = Number((tour.precio * personasNum).toFixed(2));

  // Registrar la reserva
  const { data: reserva, error: errorReserva } = await supabase
    .from('reservas')
    .insert([{
      tour_id: tour.id,
      nombre: nombre.trim(),
      correo: correo.trim(),
      fecha,
      personas: personasNum,
      total
    }])
    .select()
    .single();

  if (errorReserva) {
    return res.status(500).json({ mensaje: 'Error al guardar la reserva', detalle: errorReserva.message });
  }

  // Descontar cupos en la tabla tours
  const nuevosCupos = tour.cupos - personasNum;
  const { error: errorUpdate } = await supabase
    .from('tours')
    .update({ cupos: nuevosCupos })
    .eq('id', tour.id);

  if (errorUpdate) {
    return res.status(500).json({ mensaje: 'Reserva creada, pero hubo un error al actualizar cupos' });
  }

  res.status(201).json({
    mensaje: 'Reserva confirmada con éxito',
    reserva,
    cupos_restantes: nuevosCupos
  });
});

app.listen(PORT, () => {
  console.log(`Servidor de Turismo Imbabura corriendo en http://localhost:${PORT}`);
});