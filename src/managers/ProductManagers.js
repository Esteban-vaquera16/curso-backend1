const fs = require("fs").promises;

class ProductManager {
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

  async #writeFile(products) {
    await fs.writeFile(this.path, JSON.stringify(products, null, 2));
  }

  async getAll() {
    return this.#readFile();
  }

  async getById(id) {
    const products = await this.#readFile();
    return products.find(p => String(p.id) === String(id)) || null;
  }

  async add(productData) {
    const products = await this.#readFile();

    const maxId = products.reduce(
      (max, p) => Math.max(max, Number(p.id)),
      0
    );
    const newId = maxId + 1;

    const newProduct = {
      id: newId,
      status: true,
      thumbnails: [],
      ...productData, // lo que venga del body pisa los defaults
    };

    products.push(newProduct);
    await this.#writeFile(products);
    return newProduct;
  }

  async update(id, updates) {
    const products = await this.#readFile();
    const index = products.findIndex(p => String(p.id) === String(id));
    if (index === -1) return null;

    // No permitir modificar el id:
    const { id: _, ...rest } = updates;

    products[index] = {
      ...products[index],
      ...rest,
    };

    await this.#writeFile(products);
    return products[index];
  }

  async delete(id) {
    const products = await this.#readFile();
    const index = products.findIndex(p => String(p.id) === String(id));
    if (index === -1) return false;

    products.splice(index, 1);
    await this.#writeFile(products);
    return true;
  }
}

module.exports = ProductManager;
