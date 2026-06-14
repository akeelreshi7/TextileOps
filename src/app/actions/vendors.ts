"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendVendorInvitationEmail, sendNotificationEmail } from "@/lib/email";
import { PlanGuard } from "@/server/services/plan-guard";

export async function bulkArchiveVendors(vendorIds: string[]) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");
  if (session.user.role?.toLowerCase() !== "admin" && session.user.role?.toLowerCase() !== "coordinator") {
    throw new Error("Forbidden: Insufficient permissions to archive suppliers.");
  }

  // Plan enforcement: block if workspace is read-only
  await PlanGuard.assertWritable(session.user.companyId);

  const companyId = session.user.companyId;

  await prisma.vendor.updateMany({
    where: {
      id: { in: vendorIds },
      companyId: companyId
    },
    data: {
      status: "INACTIVE"
    }
  });

  await logAction(
    session.user.id,
    "BULK_VENDORS_ARCHIVED",
    "Vendor",
    "bulk",
    { count: vendorIds.length, vendorIds }
  );

  revalidatePath("/vendors");
  return { success: true };
}

export async function bulkReassignCoordinator(vendorIds: string[], coordinatorId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");
  if (session.user.role?.toLowerCase() !== "admin" && session.user.role?.toLowerCase() !== "coordinator") {
    throw new Error("Forbidden: Insufficient permissions to reassign coordinators.");
  }

  // Plan enforcement: block if workspace is read-only
  await PlanGuard.assertWritable(session.user.companyId);

  const companyId = session.user.companyId;

  // Validate coordinator exists in this company
  if (coordinatorId) {
    const coordinator = await prisma.user.findFirst({
      where: { id: coordinatorId, companyId: companyId }
    });
    if (!coordinator) throw new Error("Target coordinator not found in your company.");
  }

  await prisma.vendor.updateMany({
    where: {
      id: { in: vendorIds },
      companyId: companyId
    },
    data: {
      coordinatorId: coordinatorId || null
    }
  });

  await logAction(
    session.user.id,
    "BULK_VENDORS_REASSIGNED",
    "Vendor",
    "bulk",
    { count: vendorIds.length, coordinatorId }
  );

  revalidatePath("/vendors");
  return { success: true };
}

export async function getVendorComments(vendorId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const companyId = session.user.companyId;

  // Verify vendor belongs to company
  const vendor = await prisma.vendor.findFirst({
    where: { id: vendorId, companyId }
  });
  if (!vendor) throw new Error("Vendor not found");

  const isVendorUser = session.user.role?.toUpperCase() === 'VENDOR';

  return prisma.comment.findMany({
    where: {
      vendorId,
      // Vendor users can only see isInternal: false comments
      ...(isVendorUser ? { isInternal: false } : {})
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          image: true
        }
      }
    },
    orderBy: {
      createdAt: 'asc'
    }
  });
}

export async function createVendorComment(vendorId: string, content: string, isInternal: boolean) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const companyId = session.user.companyId;

  // Verify vendor belongs to company
  const vendor = await prisma.vendor.findFirst({
    where: { id: vendorId, companyId }
  });
  if (!vendor) throw new Error("Vendor not found");

  const isVendorUser = session.user.role?.toUpperCase() === 'VENDOR';
  if (isVendorUser && isInternal) {
    throw new Error("Forbidden: Vendor users cannot create internal comments.");
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      isInternal,
      vendorId,
      userId: session.user.id
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          image: true
        }
      }
    }
  });

  return comment;
}

export async function inviteVendorUser(data: {
  email: string;
  name: string;
  vendorId: string;
  notes?: string;
}) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const companyId = session.user.companyId;

  // 1. Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: { email: data.email.toLowerCase().trim() }
  });

  if (existingUser) {
    // Check if membership already exists
    const existingMembership = await prisma.vendorMembership.findUnique({
      where: {
        userId_vendorId: {
          userId: existingUser.id,
          vendorId: data.vendorId
        }
      }
    });

    if (!existingMembership) {
      await prisma.vendorMembership.create({
        data: {
          userId: existingUser.id,
          companyId,
          vendorId: data.vendorId
        }
      });
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { name: true }
    });

    try {
      await sendNotificationEmail(
        data.email,
        `Workspace Access Granted on TextileOps`,
        `You have been granted access to collaborate as a Vendor Partner for "${company?.name || "TextileOps"}" in their portal. Sign in to your existing account to access this workspace.`,
        process.env.NODE_ENV === "production" ? "https://vendors.textileops.com/login" : "http://vendors.localhost:3000/login",
        'team',
        'Log in to Portal'
      );
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
    }

    await logAction(
      session.user.id,
      "VENDOR_ACCESS_GRANTED",
      "User",
      existingUser.id,
      { email: data.email, vendorId: data.vendorId }
    );

    revalidatePath(`/vendors/${data.vendorId}`);
    return { success: true, type: "existing" };
  }

  // 2. Check if there's an active invitation for this email
  const existingInvite = await prisma.vendorInvitation.findFirst({
    where: { email: data.email, acceptedAt: null, expiresAt: { gt: new Date() } }
  });
  if (existingInvite) {
    throw new Error("An active invitation is already pending for this email address.");
  }

  // 3. Generate token and details
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invite = await prisma.vendorInvitation.create({
    data: {
      token,
      email: data.email,
      companyId,
      vendorId: data.vendorId,
      invitedById: session.user.id,
      expiresAt,
      status: "PENDING"
    }
  });

  // 4. Audit Log
  await logAction(
    session.user.id,
    "INVITATION_SENT",
    "VendorInvitation",
    invite.id,
    { email: data.email, vendorId: data.vendorId }
  );

  // 5. Send Email via Resend
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { name: true }
  });
  const vendor = await prisma.vendor.findUnique({
    where: { id: data.vendorId },
    select: { name: true }
  });

  const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
  const inviteUrl = `${protocol}vendors.${baseDomain}/invite/${token}`;

  try {
    await sendVendorInvitationEmail(
      data.email,
      company?.name || "TextileOps Workspace",
      session.user.name || "A coordinator",
      vendor?.name || "partner supplier",
      inviteUrl
    );
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
  }

  return { success: true, inviteId: invite.id };
}

export async function resendVendorInvitation(inviteId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const invite = await prisma.vendorInvitation.findFirst({
    where: { id: inviteId, companyId: session.user.companyId }
  });
  if (!invite) throw new Error("Invitation not found.");
  if (invite.acceptedAt) throw new Error("Invitation already accepted.");

  // Regenerate token and expiry
  const newToken = crypto.randomBytes(32).toString('hex');
  const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const updatedInvite = await prisma.vendorInvitation.update({
    where: { id: inviteId },
    data: {
      token: newToken,
      expiresAt: newExpiresAt,
      status: "PENDING"
    }
  });

  // Audit Log
  await logAction(
    session.user.id,
    "INVITATION_RESENT",
    "VendorInvitation",
    inviteId,
    { email: invite.email }
  );

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
    select: { name: true }
  });
  const vendor = await prisma.vendor.findUnique({
    where: { id: invite.vendorId },
    select: { name: true }
  });

  const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
  const inviteUrl = `${protocol}vendors.${baseDomain}/invite/${newToken}`;

  try {
    await sendVendorInvitationEmail(
      invite.email,
      company?.name || "TextileOps Workspace",
      session.user.name || "A coordinator",
      vendor?.name || "partner supplier",
      inviteUrl
    );
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
  }

  return { success: true };
}

export async function getVendorInvitations(vendorId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const companyId = session.user.companyId;

  return prisma.vendorInvitation.findMany({
    where: { vendorId, companyId },
    include: {
      invitedBy: {
        select: { name: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function disableVendorUserAccess(userId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");
  if (session.user.role?.toLowerCase() !== "admin" && session.user.role?.toLowerCase() !== "coordinator") {
    throw new Error("Forbidden: Insufficient permissions to disable access.");
  }

  const user = await prisma.user.findFirst({
    where: { id: userId, companyId: session.user.companyId }
  });
  if (!user) throw new Error("User not found.");

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: false }
  });

  await logAction(
    session.user.id,
    "VENDOR_DISABLED",
    "User",
    userId,
    { email: user.email }
  );

  if (user.vendorId) {
    revalidatePath(`/vendors/${user.vendorId}`);
  }
  return { success: true };
}

export async function validateVendorInvitationToken(token: string) {
  const invite = await prisma.vendorInvitation.findUnique({
    where: { token },
    include: {
      company: { select: { name: true } },
      vendor: { select: { name: true } },
      invitedBy: { select: { name: true } }
    }
  });

  if (!invite) {
    return { valid: false, error: "Invitation not found or invalid link." };
  }

  if (invite.acceptedAt || invite.status === "ACCEPTED") {
    return { valid: false, error: "This invitation has already been accepted." };
  }

  if (invite.status === "REVOKED") {
    return { valid: false, error: "This invitation has been revoked." };
  }

  if (invite.expiresAt < new Date()) {
    return { valid: false, error: "This invitation has expired. Please ask the coordinator to resend it." };
  }

  return {
    valid: true,
    invite: {
      email: invite.email,
      companyName: invite.company.name,
      vendorName: invite.vendor.name,
      invitedBy: invite.invitedBy.name || "A coordinator",
      companyId: invite.companyId,
      vendorId: invite.vendorId
    }
  };
}

export async function acceptVendorInvitation(token: string, password: string, name: string) {
  const validation = await validateVendorInvitationToken(token);
  if (!validation.valid || !validation.invite) {
    throw new Error(validation.error || "Invalid invitation token.");
  }

  const { email, companyId, vendorId } = validation.invite;

  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const userId = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findFirst({
      where: { email: email.toLowerCase().trim() }
    });

    let userId = "";
    if (existing) {
      const user = await tx.user.update({
        where: { id: existing.id },
        data: {
          name: name.trim(),
          password: hashedPassword,
          role: "VENDOR" as any,
          companyId: companyId,
          vendorId: vendorId,
          emailVerified: new Date()
        }
      });
      userId = user.id;
    } else {
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: "VENDOR" as any,
          companyId: companyId,
          vendorId: vendorId,
          emailVerified: new Date()
        }
      });
      userId = user.id;
    }

    await tx.vendorInvitation.update({
      where: { token },
      data: { 
        acceptedAt: new Date(),
        status: "ACCEPTED"
      }
    });

    // Ensure VendorMembership is created
    const existingMembership = await tx.vendorMembership.findFirst({
      where: { userId, vendorId }
    });
    if (!existingMembership) {
      await tx.vendorMembership.create({
        data: {
          userId,
          companyId,
          vendorId
        }
      });
    }

    // Return userId from transaction so we can log outside
    return userId;
  });

  await logAction(
    userId,
    "INVITATION_ACCEPTED",
    "VendorInvitation",
    token,
    { email }
  );

  return { success: true };
}

