// /api/auth/register/route.ts
import { connectDB } from "@/db/db";
import User from "@/models/user.model";
import { sendOTP } from "@/lib/mail";
import merchantModel from "@/models/merchant.model";

export async function POST(req: Request) {
  await connectDB();

  const { email, password,role } = await req.json();
//   console.log(role)


  const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const Model = role === "merchant" ? merchantModel : User;
  
  const user = await Model.create({
    email,
    password,
    otp,
    otpExpiry: new Date(Date.now() + 10 * 60 * 1000),
  });

  await sendOTP(email, otp);

  return Response.json({ 
    user,
    message: "OTP sent"
 });
}