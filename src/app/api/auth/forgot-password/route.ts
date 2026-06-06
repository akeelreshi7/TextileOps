import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import crypto from "crypto";
import { sendPasswordResetEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Return a successful response even if the user doesn't exist to prevent email enumeration
      return NextResponse.json({ success: true });
    }

    // Generate a secure random token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 1000 * 60 * 60); // 1 hour from now

    // Upsert the token in the database
    await prisma.passwordResetToken.upsert({
      where: {
        email_token: {
          email,
          token,
        },
      },
      update: {
        token,
        expires,
      },
      create: {
        email,
        token,
        expires,
      },
    });

    // We can't rely on `request.url` completely if we're behind a proxy, but we can construct it
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    // Send the email
    await sendPasswordResetEmail(user.email as string, resetUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
