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


const verificarToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Debes iniciar sesión para realizar esta acción' });
  }

  const token = authHeader.split(' ')[1];
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data?.user) {
    return res.status(401).json({ mensaje: 'Sesión inválida o expirada. Vuelve a iniciar sesión.' });
  }

  req.user = data.user;
  next();
};

const verificarAdmin = (req, res, next) => {
  if (req.user?.email !== 'admin@tienda.com') {
    return res.status(403).json({
      mensaje: 'Acceso denegado: solo el administrador puede registrar nuevos tours.'
    });
  }
  next();
};

app.get('/', (req, res) => {
  res.json({ mensaje: 'API de Turismo en Imbabura funcionando correctamente' });
});


app.post('/auth/registro', async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ mensaje: 'Completa nombre, correo y contraseña' });
  }
  if (password.length < 6) {
    return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
  }

  const { error: errorCrear } = await supabase.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
    user_metadata: { nombre: nombre.trim(), rol: 'turista' }
  });

  if (errorCrear) {
    return res.status(400).json({ mensaje: errorCrear.message });
  }

  const { data, error: errorLogin } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (errorLogin) {
    return res.status(400).json({ mensaje: errorLogin.message });
  }

  res.status(201).json({ user: data.user, session: data.session });
});

// Inicio de sesión
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ mensaje: 'Ingresa tu correo y contraseña' });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
  }

  res.status(200).json({ user: data.user, session: data.session });
});

// Recuperar perfil con el token guardado
app.get('/auth/perfil', verificarToken, (req, res) => {
  res.status(200).json({ user: req.user });
});

// --- RUTAS DE TOURS ---

// 1. GET /tours y GET /tours?buscar=texto
app.get('/tours', async (req, res) => {
  const buscar = req.query.buscar;
  let consulta = supabase.from('tours').select('*').order('id', { ascending: true });

  if (buscar && buscar.trim() !== '') {
    const texto = buscar.trim();
    consulta = consulta.or(`nombre.ilike.%${texto}\%,canton.ilike.\%${texto}%`);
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

// 3. POST /tours (solo admin@tienda.com)
app.post('/tours', verificarToken, verificarAdmin, async (req, res) => {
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

// --- RUTAS DE RESERVAS ---

// 4. POST /reservas (requiere usuario autenticado)
app.post('/reservas', verificarToken, async (req, res) => {
  const { tour_id, nombre, correo, fecha, personas, metodo_pago, ultimos_digitos } = req.body;

  if (!tour_id || !nombre || !correo || !fecha || !personas) {
    return res.status(400).json({ mensaje: 'Todos los campos de la reserva son obligatorios' });
  }

  if (metodo_pago === 'tarjeta' && (!ultimos_digitos || !/^\d{4}$/.test(ultimos_digitos))) {
    return res.status(400).json({ mensaje: 'Debes validar una tarjeta válida antes de confirmar la reserva' });
  }

  const personasNum = parseInt(personas, 10);
  if (isNaN(personasNum) || personasNum < 1) {
    return res.status(400).json({ mensaje: 'El número de personas debe ser al menos 1' });
  }

  const { data: tour, error: errorTour } = await supabase
    .from('tours')
    .select('*')
    .eq('id', tour_id)
    .single();

  if (errorTour || !tour) {
    return res.status(404).json({ mensaje: 'El tour seleccionado no existe' });
  }

  if (personasNum > tour.cupos) {
    return res.status(400).json({
      mensaje: `No hay suficientes cupos disponibles. Quedan ${tour.cupos} cupos.`
    });
  }

  const total = Number((tour.precio * personasNum).toFixed(2));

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

// 5. GET /mis-reservas (historial del usuario logueado)
app.get('/mis-reservas', verificarToken, async (req, res) => {
  const { data, error } = await supabase
    .from('reservas')
    .select('*, tours(nombre, canton, imagen)')
    .eq('correo', req.user.email)
    .order('id', { ascending: false });

  if (error) {
    return res.status(500).json({ mensaje: 'Error al cargar tus reservas', detalle: error.message });
  }

  res.status(200).json(data);
});

// 6. GET /admin/reservas (obtener todas las reservas del sistema - solo admin)
app.get('/admin/reservas', verificarToken, verificarAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('reservas')
    .select('*, tours(id, nombre, canton, cupos)')
    .order('id', { ascending: false });

  if (error) {
    return res.status(500).json({ mensaje: 'Error al obtener todas las reservas', detalle: error.message });
  }

  res.status(200).json(data);
});

// 7. DELETE /admin/reservas/:id (dar de baja una reserva y devolver los cupos al tour)
app.delete('/admin/reservas/:id', verificarToken, verificarAdmin, async (req, res) => {
  const reservaId = parseInt(req.params.id, 10);
  if (isNaN(reservaId)) {
    return res.status(400).json({ mensaje: 'El ID de la reserva debe ser numérico' });
  }

  // 1. Buscar la reserva para saber a qué tour pertenece y cuántos cupos ocupaba
  const { data: reserva, error: errorBuscar } = await supabase
    .from('reservas')
    .select('*')
    .eq('id', reservaId)
    .single();

  if (errorBuscar || !reserva) {
    return res.status(404).json({ mensaje: 'La reserva no existe o ya fue dada de baja' });
  }

  // 2. Eliminar la reserva de la base de datos
  const { error: errorEliminar } = await supabase
    .from('reservas')
    .delete()
    .eq('id', reservaId);

  if (errorEliminar) {
    return res.status(500).json({ mensaje: 'Error al eliminar la reserva', detalle: errorEliminar.message });
  }

  // 3. Consultar los cupos actuales del tour y sumar los cupos liberados
  const { data: tour } = await supabase
    .from('tours')
    .select('id, nombre, cupos')
    .eq('id', reserva.tour_id)
    .single();

  let nuevosCupos = null;
  if (tour) {
    nuevosCupos = tour.cupos + reserva.personas;
    const { error: errorCupos } = await supabase
      .from('tours')
      .update({ cupos: nuevosCupos })
      .eq('id', tour.id);

    if (errorCupos) {
      return res.status(500).json({
        mensaje: 'La reserva se eliminó, pero hubo un error al devolver los cupos al tour'
      });
    }
  }

  res.status(200).json({
    mensaje: `Reserva #${reservaId} dada de baja. Se devolvieron ${reserva.personas} cupo(s).`,
    cupos_actualizados: nuevosCupos
  });
});

app.listen(PORT, () => {
  console.log(`Servidor de Turismo Imbabura corriendo en http://localhost:${PORT}`);
});