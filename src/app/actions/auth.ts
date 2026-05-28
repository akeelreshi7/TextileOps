"use server";

import { prisma } from "@/server/db/prisma";
import bcrypt from "bcryptjs";

interface SignupResult {
  success: boolean;
  error?: string;
}

/**
 * Register a new user with their company.
 * Creates a User + Company in a single transaction.
 */
export async function registerUser(
  firstName: string,
  lastName: string,
  companyName: string,
  email: string,
  password: string
): Promise<SignupResult> {
  try {
    // Validate inputs
    if (!firstName || !lastName || !companyName || !email || !password) {
      return { success: false, error: "All fields are required." };
    }

    if (password.length < 8) {
      return { success: false, error: "Password must be at least 8 characters." };
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return { success: false, error: "An account with this email already exists." };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user + company in a transaction
    await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: companyName.trim(),
          plan: "trial",
        },
      });

      await tx.user.create({
        data: {
          name: `${firstName.trim()} ${lastName.trim()}`,
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: "admin", // First user of a company is always admin
          companyId: company.id,
        },
      });
    });

    return { success: true };
  } catch (error: any) {
    console.error("Signup error:", error);

    // Handle Prisma unique constraint violation
    if (error?.code === "P2002") {
      return { success: false, error: "An account with this email already exists." };
    }

    return { success: false, error: "Something went wrong. Please try again." };
  }
}
