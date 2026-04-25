import Product from "@/models/product.model";
import { NextResponse } from "next/server";

export async function GET(){
    const products = await Product.find();

    return NextResponse.json({
        products,
        message:"Products fetched all."
    }, { status: 200 })
}