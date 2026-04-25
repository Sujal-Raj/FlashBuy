import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/db";
import Order from "@/models/order.model";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    let orders;

    if (userId) {
      // 🔹 Get orders for a specific user
      orders = await Order.find({ user: userId })
        .populate("items.product")
        .sort({ createdAt: -1 });
    } else {
      // 🔹 Get all orders (admin use)
      orders = await Order.find()
        .populate("items.product")
        .sort({ createdAt: -1 });
    }

    return NextResponse.json(
      {
        message: "Orders fetched successfully",
        orders,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch orders error:", error);

    return NextResponse.json(
      {
        message: "Failed to fetch orders",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}