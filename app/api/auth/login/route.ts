// /api/auth/login/route.ts
import { comparePassword, generateToken } from "@/lib/auth";
import { connectDB } from "@/db/db";
import Merchant from "@/models/merchant.model";
import User from "@/models/user.model";

export async function POST(req: Request) {
  await connectDB();

  const { email, password, role } = await req.json();

  const Model = role === "merchant" ? Merchant : User;

  const user = await Model.findOne({ email });

  if (!user) return Response.json({ error: "Not found" });

  const isMatch = await comparePassword(password, user.password);

  if (!isMatch) return Response.json({ error: "Wrong password" });

  const token = generateToken({ id: user._id, role });

  const res = Response.json({ 
    message: "Logged in",
    userId: user._id.toString(),
    role 
  });

//   localStorage.setItem("userId", user._id.toString());

  res.headers.set(
    "Set-Cookie",
    `token=${token}; Path=/; HttpOnly; Secure`
  );

  return res;
}