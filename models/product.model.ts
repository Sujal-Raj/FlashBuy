import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description:{
        type:String,
    },
    category:{
        type:String,
    },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
  },
  { timestamps: true }
);


const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);

export default Product;