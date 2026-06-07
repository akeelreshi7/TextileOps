"use server";

import { prisma } from "@/server/db/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendVerificationEmail } from "@/lib/email";

interface SignupResult {
  success: boolean;
  error?: string;
}

/**
 * Register a new user with their company.
 * Creates a User + Company in a single transaction.
 */
export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<SignupResult> {
  try {
    // Validate inputs
    if (!fullName || !email || !password) {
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
    
    // Generate verification token
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 24); // 24 hours expiry
    
    const now = new Date();
    const trialEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

    // Create user + company + subscription + usage metrics + verification token in a transaction
    await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: `${fullName.trim()}'s Workspace`, // Placeholder, updated in onboarding
          plan: "TRIAL",
          status: "TRIAL_ACTIVE",
          trialStartedAt: now,
          trialEndsAt: trialEndsAt,
        },
      });

      await tx.user.create({
        data: {
          name: fullName.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: "ADMIN" as any, // First user of a company is always admin
          companyId: company.id,
          onboardingCompleted: false,
        },
      });

      // Create Subscription record for trial lifecycle tracking
      await tx.subscription.create({
        data: {
          companyId: company.id,
          plan: "TRIAL",
          status: "TRIAL_ACTIVE",
          startedAt: now,
          trialStartedAt: now,
          trialEndsAt: trialEndsAt,
        },
      });

      // Create UsageMetrics record for resource tracking
      await tx.usageMetrics.create({
        data: { companyId: company.id },
      });

      await tx.verificationToken.create({
        data: {
          identifier: email.toLowerCase().trim(),
          token,
          expires,
        },
      });
    });

    // Send Verification Email
    const verifyUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/verify-email?token=${token}&email=${encodeURIComponent(email.toLowerCase().trim())}`;
    await sendVerificationEmail(email.toLowerCase().trim(), verifyUrl);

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

/**
 * Checks if the given email exists but is unverified.
 */
export async function checkUnverifiedEmail(email: string): Promise<boolean> {
  if (!email) return false;
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() }
  });
  if (!user) return false;
  return user.emailVerified === null;
}

/**
 * Resends the verification email for an unverified account.
 */
export async function resendVerificationEmailAction(email: string): Promise<SignupResult> {
  try {
    if (!email) return { success: false, error: "Email is required." };
    
    const targetEmail = email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
      where: { email: targetEmail }
    });

    if (!user) {
      return { success: false, error: "User not found." };
    }

    if (user.emailVerified) {
      return { success: false, error: "Email is already verified." };
    }

    // Generate a new verification token
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date();
    expires.setHours(expires.getHours() + 24);

    await prisma.verificationToken.create({
      data: {
        identifier: targetEmail,
        token,
        expires,
      },
    });

    const verifyUrl = `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/verify-email?token=${token}&email=${encodeURIComponent(targetEmail)}`;
    await sendVerificationEmail(targetEmail, verifyUrl);

    return { success: true };
  } catch (error: any) {
    console.error("Resend verification error:", error);
    return { success: false, error: "Failed to resend verification email. Please try again." };
  }
}
