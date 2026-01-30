const { Router } = require("express");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

const router = Router();

router.get("/", (req, res) => {
  res.redirect("/products");
});

router.get("/realtimeproducts", (req, res) => {
  res.render("realTimeProducts", { title: "Real Time Products" });
});

function buildLink(base, query, page) {
  const params = new URLSearchParams(query);
  params.set("page", page);
  return `${base}?${params.toString()}`;
}

router.get("/products", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const sortParam = (req.query.sort || "").toLowerCase();
    const sort = sortParam === "asc" ? { price: 1 } : sortParam === "desc" ? { price: -1 } : undefined;

    const filter = {};
    if (req.query.query) {
      const s = String(req.query.query).toLowerCase().trim();
      if (s === "true" || s === "false") filter.status = (s === "true");
      else filter.category = req.query.query;
    }

    const result = await Product.paginate(filter, { limit, page, sort, lean: true });

    return res.render("index", {
      title: "Productos",
      products: result.docs,
      page: result.page,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? buildLink("/products", req.query, result.prevPage) : null,
      nextLink: result.hasNextPage ? buildLink("/products", req.query, result.nextPage) : null,
    });
  } catch (err) {
    console.error("Error en /products:", err);
    return res.status(500).send("Error interno en /products. Mirá la consola del servidor.");
  }
});


router.get("/products/:pid", async (req, res) => {
  const product = await Product.findById(req.params.pid).lean();
  if (!product) return res.status(404).send("Producto no encontrado");
  res.render("product", { title: product.title, product });
});

router.get("/carts/:cid", async (req, res) => {
  const cart = await Cart.findById(req.params.cid).populate("products.product").lean();
  if (!cart) return res.status(404).send("Carrito no encontrado");
  res.render("cart", { title: "Carrito", cart });
});

module.exports = router;
