const fs = require("fs").promises;

class CartManager {
  constructor(path) {
    this.path = path;
  }

  async #readFile() {
    try {
      const data = await fs.readFile(this.path, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      if (error.code === "ENOENT") return [];
      throw error;
    }
  }

  async #writeFile(carts) {
    await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
  }

  async getById(id) {
    const carts = await this.#readFile();
    return carts.find(c => String(c.id) === String(id)) || null;
  }

  async createCart() {
    const carts = await this.#readFile();

    const maxId = carts.reduce(
      (max, c) => Math.max(max, Number(c.id)),
      0
    );
    const newId = maxId + 1;

    const newCart = {
      id: newId,
      products: [],
    };

    carts.push(newCart);
    await this.#writeFile(carts);
    return newCart;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readFile();
    const index = carts.findIndex(c => String(c.id) === String(cartId));
    if (index === -1) return null;

    const cart = carts[index];

    const existing = cart.products.find(
      p => String(p.product) === String(productId)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.products.push({
        product: productId,
        quantity: 1,
      });
    }

    carts[index] = cart;
    await this.#writeFile(carts);
    return cart;
  }
}

module.exports = CartManager;