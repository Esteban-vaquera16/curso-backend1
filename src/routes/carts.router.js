const { Router } = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const router = Router();

// crear carrito
router.post("/", async (req, res) => {
  const cart = await Cart.create({ products: [] });
  res.status(201).json(cart);
});

// GET /api/carts/:cid con populate
router.get("/:cid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid).populate("products.product").lean();
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
  res.json(cart);
});

// agregar producto (incrementa)
router.post("/:cid/products/:pid", async (req, res) => {
  const qty = Number(req.body.quantity) || 1;

  const productExists = await Product.exists({ _id: req.params.pid });
  if (!productExists) return res.status(404).json({ error: "Producto no encontrado" });

  const cart = await Cart.findById(req.params.cid);
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

  const idx = cart.products.findIndex(p => String(p.product) === String(req.params.pid));
  if (idx >= 0) cart.products[idx].quantity += qty;
  else cart.products.push({ product: req.params.pid, quantity: qty });

  await cart.save();
  res.json({ ok: true });
});

// ✅ DELETE /api/carts/:cid/products/:pid
router.delete("/:cid/products/:pid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid);
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

  cart.products = cart.products.filter(p => String(p.product) !== String(req.params.pid));
  await cart.save();
  res.json({ ok: true });
});

// ✅ PUT /api/carts/:cid  (reemplaza array completo)
router.put("/:cid", async (req, res) => {
  const { products } = req.body; // [{product, quantity}]
  if (!Array.isArray(products)) return res.status(400).json({ error: "products debe ser array" });

  const cart = await Cart.findByIdAndUpdate(req.params.cid, { products }, { new: true });
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

  res.json(cart);
});

// ✅ PUT /api/carts/:cid/products/:pid (solo quantity)
router.put("/:cid/products/:pid", async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isFinite(quantity) || quantity < 1) return res.status(400).json({ error: "quantity inválido" });

  const cart = await Cart.findById(req.params.cid);
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });

  const item = cart.products.find(p => String(p.product) === String(req.params.pid));
  if (!item) return res.status(404).json({ error: "Producto no está en el carrito" });

  item.quantity = quantity;
  await cart.save();
  res.json({ ok: true });
});

// DELETE /api/carts/:cid  
router.delete("/:cid", async (req, res) => {
  const cart = await Cart.findByIdAndUpdate(req.params.cid, { products: [] }, { new: true });
  if (!cart) return res.status(404).json({ error: "Carrito no encontrado" });
  res.json({ ok: true });
});

module.exports = router;
