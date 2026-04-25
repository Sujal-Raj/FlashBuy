import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/db";
import Order from "@/models/order.model";
import Cart from "@/models/cart.model";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const { user, items, totalAmount, address } = body;

    // 🔴 Basic validation
    if (!user || !items || items.length === 0 || !totalAmount || !address) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    // ✅ Create order
    const newOrder = await Order.create({
      user,
      items,
      totalAmount,
      address,
    });

    // 🧹 Optional: clear user's cart after order
    await Cart.findOneAndUpdate(
      { user },
      { $set: { items: [] } }
    );

    return NextResponse.json(
      {
        message: "Order created successfully",
        order: newOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order creation error:", error);

    return NextResponse.json(
      {
        message: "Failed to create order",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}