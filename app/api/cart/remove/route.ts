import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/db";
import Cart from "@/models/cart.model";

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { userId, productId } = await request.json();

    if (!userId || !productId) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return NextResponse.json(
        { message: "Cart not found" },
        { status: 404 }
      );
    }

    // ✅ Remove item
    cart.items = cart.items.filter(
      (item: any) => item.product.toString() !== productId
    );

    await cart.save();

    return NextResponse.json({
      message: "Item removed successfully",
      cart,
    });
  } catch (error) {
    console.error("Remove cart item error:", error);

    return NextResponse.json(
      {
        message: "Failed to remove item",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}