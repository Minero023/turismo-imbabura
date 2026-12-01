import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

const productos = [
  { id: 1, nombre: "Lechugas", precio: 15.5 },
  { id: 2, nombre: "Club", precio: 50.25 },
  { id: 3, nombre: "Huevos", precio: 10.5 },
  { id: 4, nombre: "Leche", precio: 1.5 },
  { id: 5, nombre: "Pan", precio: 2.0 },
  { id: 6, nombre: "Arroz", precio: 3.5 },
  { id: 7, nombre: "Frijoles", precio: 4.0 },
  { id: 8, nombre: "Aceite", precio: 5.0 },
  { id: 9, nombre: "Azúcar", precio: 2.5 },
  { id: 10, nombre: "Sal", precio: 1.0 }
];
let siguientesId = productos.length + 1;

app.use(cors());
app.use(express.json());
//Llamada get basica para verificar que la API funciona correctamente
app.get('/', (req, res) => {
  res.send('BIENVENIDO A MI API PUCESI');
});
//Llamada get para obtener todos los productos
app.get("/productos", (req, res) => {
  res.json(productos);
});
//Esta funcion,lee y activa la API en el puerto 3000, y muestra un mensaje en la consola indicando que el servidor está corriendo correctamente.
app.get("/productos/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const producto = productos.find(p => p.id === id);
  if (!producto) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.json(producto);
});
app.get("/productos/nombre/:nombre", (req, res) => {
  const nombre = req.params.nombre.toLowerCase();
  
  const resultados = productos.filter(p => 
    p.nombre.toLowerCase().startsWith(nombre)
  );

  if (resultados.length === 0) {
    return res.status(404).json({ error: "No se encontraron productos" });
  }

  res.json(resultados);
});
//post, debe almacenar en el array producttos
app.post("/agregarproductos", (req, res) => {
  const { nombre, precio } = req.body;
  const nuevoProducto = { id: siguientesId, nombre, precio };
  productos.push(nuevoProducto);
  siguientesId++;
  res.status(201).json(nuevoProducto);
});
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});