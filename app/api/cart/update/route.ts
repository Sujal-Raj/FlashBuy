import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/db/db";
import Cart from "@/models/cart.model";

export async function PUT(request: NextRequest) {
  try {
    await connectDB();

    const { userId, productId, quantity } = await request.json();

    if (!userId || !productId || quantity == null) {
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

    const itemIndex = cart.items.findIndex(
      (item: any) => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return NextResponse.json(
        { message: "Item not found in cart" },
        { status: 404 }
      );
    }

    // ✅ Update quantity
    cart.items[itemIndex].quantity = quantity;

    await cart.save();

    return NextResponse.json({
      message: "Quantity updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Update cart error:", error);

    return NextResponse.json(
      {
        message: "Failed to update quantity",
        error: (error as Error).message,
      },
      { status: 500 }
    );
  }
}