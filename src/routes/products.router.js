const { Router } = require("express");
const Product = require("../models/Product");

const router = Router();

function buildLink(req, page) {
  const params = new URLSearchParams(req.query);
  params.set("page", page);
  return `${req.baseUrl}?${params.toString()}`;
}

// GET /api/products?limit=&page=&sort=asc|desc&query=
router.get("/", async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const sortParam = (req.query.sort || "").toLowerCase();
    const sort = sortParam === "asc" ? { price: 1 } : sortParam === "desc" ? { price: -1 } : undefined;

    // query: categoria o disponibilidad(status)
    const filter = {};
    const q = req.query.query;
    if (q != null && q !== "") {
      const s = String(q).toLowerCase().trim();
      if (s === "true" || s === "false") filter.status = (s === "true");
      else filter.category = q;
    }

    const result = await Product.paginate(filter, { limit, page, sort, lean: true });

    res.json({
      status: "success",
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage ? buildLink(req, result.prevPage) : null,
      nextLink: result.hasNextPage ? buildLink(req, result.nextPage) : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: "error",
      payload: [],
      totalPages: 0,
      prevPage: null,
      nextPage: null,
      page: 1,
      hasPrevPage: false,
      hasNextPage: false,
      prevLink: null,
      nextLink: null,
    });
  }
});

// (CRUD básico si lo necesitás)
router.get("/:pid", async (req, res) => {
  const p = await Product.findById(req.params.pid).lean();
  if (!p) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(p);
});

router.post("/", async (req, res) => {
  try {
    const created = await Product.create(req.body);

    // si querés que realtime se actualice por Postman:
    const io = req.app.get("io");
    if (io) io.emit("products:update", await Product.find().lean());

    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/:pid", async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.pid);
  if (!deleted) return res.status(404).json({ error: "Producto no encontrado" });

  const io = req.app.get("io");
  if (io) io.emit("products:update", await Product.find().lean());

  res.json({ ok: true });
});

module.exports = router;
