const { Schema, model } = require("mongoose");
const paginate = require("mongoose-paginate-v2");

const productSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    status: { type: Boolean, default: true },
    thumbnails: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.plugin(paginate);

module.exports = model("Product", productSchema);
