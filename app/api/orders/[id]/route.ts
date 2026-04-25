import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/db";
import Order from "@/models/order.model";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    // ✅ FIX HERE
    const { id: orderId } = await params;

    const body = await request.json();
    const { status } = body;

    const validStatuses = ["pending", "shipped", "delivered"];

    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { returnDocument: "after" } // ✅ updated Mongoose option
    ).populate("items.product");

    if (!updatedOrder) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update order error:", error);

    return NextResponse.json(
      {
        message: "Failed to update order",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}