// src/app.js
const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const { engine } = require("express-handlebars");

const productsRouter = require("./routes/products.router");
const cartsRouter = require("./routes/carts.router");
const viewsRouter = require("./routes/views.router");

const ProductManager = require("./managers/ProductManagers");

const app = express();
const PORT = 8080;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(express.static(path.join(__dirname, "public"))); // /js/realtime.js

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Rutas API 
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Rutas de VISTAS 
app.use("/", viewsRouter);

const httpServer = http.createServer(app);
const io = new Server(httpServer);

// Guardamos io en app para poder emitir desde endpoints HTTP 
app.set("io", io);

// ProductManager para sockets
const productsPath = path.join(__dirname, "data", "products.json");
const productManager = new ProductManager(productsPath);

io.on("connection", async (socket) => {

  const products = await productManager.getAll();
  socket.emit("products:update", products);


  socket.on("product:add", async (payload) => {
    try {
      const { title, description, code, price, stock, category } = payload || {};

      if (!title || !description || !code || price == null || stock == null || !category) {
        return socket.emit("product:error", "Faltan campos obligatorios");
      }

      await productManager.add({
        title,
        description,
        code,
        price: Number(price),
        stock: Number(stock),
        category,
        status: true,
        thumbnails: [],
      });

      io.emit("products:update", await productManager.getAll());
    } catch (err) {
      console.error(err);
      socket.emit("product:error", "Error al crear producto");
    }
  });

  // Eliminar producto en websocket
  socket.on("product:delete", async (pid) => {
    try {
      const ok = await productManager.delete(pid);
      if (!ok) return socket.emit("product:error", "Producto no encontrado");

      io.emit("products:update", await productManager.getAll());
    } catch (err) {
      console.error(err);
      socket.emit("product:error", "Error al eliminar producto");
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
