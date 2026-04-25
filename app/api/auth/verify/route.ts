import { connectDB } from "@/db/db";
import Merchant from "@/models/merchant.model";
import userModel from "@/models/user.model";
import User from "@/models/user.model";

// /api/auth/verify/route.ts
export async function POST(req: Request) {
  await connectDB();

  const { email, otp, role } = await req.json();
//   console.log(role)

  const Model = role === "merchant" ? Merchant : User;

  const user = await Model.findOne({ email });
//   console.log(user)

//   if (!user || user.otp !== otp)
//     return Response.json({ error: "Invalid OTP" });

// /api/auth/verify/route.ts
if (!user || user.otp?.toString() !== otp?.toString())
  return Response.json({ error: "Invalid OTP" });

  user.isVerified = true;
  user.otp = null;

  await user.save();

  return Response.json({ message: "Verified" });
}