require("dotenv").config();
const express = require("express");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const { engine } = require("express-handlebars");

const { connectDB } = require("./config/db");
const Product = require("./models/Product");

const productsRouter = require("./routes/products.router");
const cartsRouter = require("./routes/carts.router");
const viewsRouter = require("./routes/views.router");

const app = express();
const PORT = process.env.PORT || 8080;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// API
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// Vistas
app.use("/", viewsRouter);

//Socket.IO
const httpServer = http.createServer(app);
const io = new Server(httpServer);
app.set("io", io);

io.on("connection", async (socket) => {
  // lista inicial
  socket.emit("products:update", await Product.find().lean());

  socket.on("product:add", async (payload) => {
    try {
      const { title, description, code, price, stock, category } = payload || {};
      if (!title || !description || !code || price == null || stock == null || !category) {
        return socket.emit("product:error", "Faltan campos obligatorios");
      }

      await Product.create({
        title,
        description,
        code,
        price: Number(price),
        stock: Number(stock),
        category,
        status: true,
        thumbnails: [],
      });

      io.emit("products:update", await Product.find().lean());
    } catch (err) {
      console.error(err);
      socket.emit("product:error", err?.message || "Error al crear producto");
    }
  });

  socket.on("product:delete", async (pid) => {
    try {
      const deleted = await Product.findByIdAndDelete(pid);
      if (!deleted) return socket.emit("product:error", "Producto no encontrado");

      io.emit("products:update", await Product.find().lean());
    } catch (err) {
      console.error(err);
      socket.emit("product:error", "Error al eliminar producto");
    }
  });
});

// Arranque 
connectDB(process.env.MONGO_URL)
  .then(() => {
    httpServer.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error("Error Mongo:", e.message);
  });
