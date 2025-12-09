// src/app.js
const express = require("express");
const productsRouter = require("./routes/products.router");
const cartsRouter = require("./routes/carts.router");

const app = express();
const PORT = 8080;


app.use(express.json());
//RUTAS
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
//RUTA PARA PROBAR EL SERVIDOR
app.get("/", (req, res) => {
  res.send("API de productos y carritos funcionando 🚀");
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
