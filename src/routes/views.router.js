const { Router } = require("express");
const path = require("path");
const ProductManager = require("../managers/ProductManagers");

const router = Router();

const productsPath = path.join(__dirname, "..", "data", "products.json");
const productManager = new ProductManager(productsPath);

// lista productos 
router.get("/", async (req, res) => {
  const products = await productManager.getAll();
  res.render("home", { title: "Home", products });
});


router.get("/realtimeproducts", async (req, res) => {
  const products = await productManager.getAll();
  res.render("realTimeProducts", { title: "Realtime Products", products });
});

module.exports = router;
