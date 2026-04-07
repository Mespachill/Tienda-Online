const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

const uri = process.env.MONGODB_URI || "mongodb://Mespachill:22151203MG@ac-d1rpxjr-shard-00-00.layhyhl.mongodb.net:27017,ac-d1rpxjr-shard-00-01.layhyhl.mongodb.net:27017,ac-d1rpxjr-shard-00-02.layhyhl.mongodb.net:27017/?ssl=true&replicaSet=atlas-n795ap-shard-0&authSource=admin&appName=Cluster0";
mongoose.connect(uri)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch(err => console.log("❌ Error Mongo:", err));

// 📦 esquema producto
const ProductoSchema = new mongoose.Schema({
  nombre: String,
  precio: Number,
  imagen: String,
  categoria: String,
  stock: {
    type: Number,
    default: 0
  }
});

const Producto = mongoose.model('Producto', ProductoSchema);
const PedidoSchema = new mongoose.Schema({
  nombreCliente: String,
  telefono: String,
  direccion: String,
  metodoPago: String,
  productos: Array,
  total: Number,
  estado: {
    type: String,
    default: 'pendiente'
  },
  fecha: {
    type: Date,
    default: Date.now
  }
});

const Pedido = mongoose.model('Pedido', PedidoSchema);
// 🌐 mostrar index.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 📡 obtener productos
app.get('/productos', async (req, res) => {
  const productos = await Producto.find();
  res.json(productos);
});
app.post('/productos', async (req, res) => {
  try {
    console.log('BODY RECIBIDO:', req.body);

    const nuevoProducto = new Producto({
  nombre: req.body.nombre,
  precio: req.body.precio,
  imagen: req.body.imagen,
  categoria: req.body.categoria,
  stock: req.body.stock
});

    await nuevoProducto.save();
    console.log('✅ Producto guardado en MongoDB');
    res.json({ mensaje: 'Producto guardado correctamente' });
  } catch (error) {
    console.log('❌ ERROR AL GUARDAR:', error);
    res.status(500).json({ error: 'Error al guardar producto' });
  }
});

app.delete('/productos/:id', async (req, res) => {
  try {
    await Producto.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});
app.post('/pedidos', async (req, res) => {
  try {
    const nuevoPedido = new Pedido({
  nombreCliente: req.body.nombreCliente,
  telefono: req.body.telefono,
  direccion: req.body.direccion,
  metodoPago: req.body.metodoPago,
  productos: req.body.productos,
  total: req.body.total
});
    await nuevoPedido.save();

    for (const item of req.body.productos) {
      await Producto.findByIdAndUpdate(item._id, {
        $inc: { stock: -item.cantidad }
      });
    }

    res.json({ mensaje: 'Pedido guardado y stock actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al guardar pedido' });
  }
});
app.get('/pedidos', async (req, res) => {
  try {
    const pedidos = await Pedido.find().sort({ fecha: -1 });
    res.json(pedidos);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener pedidos' });
  }
});

app.put('/pedidos/:id', async (req, res) => {
  try {
    await Pedido.findByIdAndUpdate(req.params.id, {
      estado: req.body.estado
    });

    res.json({ mensaje: 'Estado actualizado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
});

app.delete('/pedidos/:id', async (req, res) => {
  try {
    await Pedido.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Pedido eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar pedido' });
  }
});

// 🚀 iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor en puerto ${PORT}`);
});