"use server";

import { prisma } from "@/server/db/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function completeOnboarding(data: {
  companyName: string;
  industry: string;
  country: string;
  role: string;
  size: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: "Unauthorized" };
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { company: true }
    });

    if (!user || !user.companyId) {
      return { success: false, error: "User or company not found" };
    }

    await prisma.$transaction(async (tx) => {
      // Update Company
      await tx.company.update({
        where: { id: user.companyId! },
        data: {
          name: data.companyName,
          // We can store additional metadata in settings if needed
          settings: {
            ...(user.company?.settings as any || {}),
            industry: data.industry,
            country: data.country,
            companySize: data.size
          }
        }
      });

      // Update User
      await tx.user.update({
        where: { id: user.id },
        data: {
          jobTitle: data.role,
          onboardingCompleted: true
        }
      });
    });

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    console.error("Onboarding error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}

export async function skipOnboarding() {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { success: false, error: "Unauthorized" };
    }

    await prisma.user.update({
      where: { email: session.user.email },
      data: { onboardingCompleted: true }
    });

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error) {
    console.error("Skip onboarding error:", error);
    return { success: false, error: "An unexpected error occurred" };
  }
}
