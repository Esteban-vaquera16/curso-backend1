const { Router } = require("express");
const path = require("path");
const ProductManager = require("../managers/ProductManagers");

const router = Router();

const productsPath = path.join(__dirname, "..", "data", "products.json");
const productManager = new ProductManager(productsPath);


router.get("/", async (req, res) => {
  try {
    const products = await productManager.getAll();
    res.json(products);
  } catch (error) {
    console.error("Error al obtener productos:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});


router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getById(pid);
    if (!product) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    res.json(product);
  } catch (error) {
    console.error("Error al obtener producto:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

//POST CREAR UN PRODUCTO
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails,
    } = req.body;

    // Validaciones 
    if (!title || !description || !code || price == null || stock == null || !category) {
      return res.status(400).json({
        error: "Faltan campos obligatorios: title, description, code, price, stock, category",
      });
    }

    const newProduct = await productManager.add({
      title,
      description,
      code,
      price,
      status: status ?? true,
      stock,
      category,
      thumbnails: thumbnails ?? [],
    });

    res.status(201).json(newProduct);
    const io = req.app.get("io");
    if (io) io.emit("products:update", await productManager.getAll());

  } catch (error) {
    console.error("Error al crear producto:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// PUT modificar un prodicto
router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const updates = req.body;

    const updated = await productManager.update(pid, updates);
    if (!updated) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

// DELETE eliminar producto
router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const deleted = await productManager.delete(pid);
    if (!deleted) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    res.json({ message: "Producto eliminado correctamente" });
    const io = req.app.get("io");
    if (io) io.emit("products:update", await productManager.getAll());

  } catch (error) {
    console.error("Error al eliminar producto:", error);
    res.status(500).json({ error: "Error interno del servidor" });
  }
});

module.exports = router;
