"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendClientPortalInvitationEmail, sendNotificationEmail, sendClientInvitationEmail } from "@/lib/email";
import { PlanGuard } from "@/server/services/plan-guard";

export async function inviteClientUser(data: {
  email: string;
  name: string;
  clientId: string;
  jobTitle?: string;
}) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");
  if (session.user.role?.toLowerCase() !== "admin" && session.user.role?.toLowerCase() !== "coordinator") {
    throw new Error("Forbidden: Insufficient permissions to invite clients.");
  }

  // Plan enforcement: block if workspace is read-only (trial expired)
  await PlanGuard.assertWritable(session.user.companyId);

  const companyId = session.user.companyId;

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: { email: data.email.toLowerCase().trim() }
  });

  if (existingUser) {
    // Check if membership already exists
    const existingMembership = await prisma.clientMembership.findUnique({
      where: {
        userId_clientId: {
          userId: existingUser.id,
          clientId: data.clientId
        }
      }
    });

    if (!existingMembership) {
      await prisma.clientMembership.create({
        data: {
          userId: existingUser.id,
          companyId,
          clientId: data.clientId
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
        `You have been granted access to collaborate with "${company?.name || "TextileOps"}" on their client portal. Sign in to your existing account to access this workspace.`,
        process.env.NODE_ENV === "production" ? "https://clients.textileops.com/login" : "http://clients.localhost:3000/login"
      );
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
    }

    await logAction(
      session.user.id,
      "CLIENT_ACCESS_GRANTED",
      "User",
      existingUser.id,
      { email: data.email, clientId: data.clientId }
    );

    revalidatePath(`/clients/${data.clientId}`);
    return { success: true, type: "existing" };
  }

  // Check if active invitation already exists for this email
  const existingInvite = await prisma.clientInvitation.findFirst({
    where: { email: data.email, acceptedAt: null, expiresAt: { gt: new Date() }, status: "PENDING" }
  });
  if (existingInvite) {
    throw new Error("An active invitation is already pending for this email address.");
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const invite = await prisma.clientInvitation.create({
    data: {
      token,
      email: data.email,
      companyId,
      clientId: data.clientId,
      invitedById: session.user.id,
      expiresAt,
      status: "PENDING",
      jobTitle: data.jobTitle
    }
  });

  // Update client's portal status tracking
  await prisma.client.update({
    where: { id: data.clientId },
    data: {
      portalEnabled: true,
      invitedAt: new Date()
    }
  });

  await logAction(
    session.user.id,
    "CLIENT_INVITATION_SENT",
    "ClientInvitation",
    invite.id,
    { email: data.email, clientId: data.clientId }
  );

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { name: true }
  });

  const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
  const inviteUrl = `${protocol}clients.${baseDomain}/invite/${token}`;

  try {
    await sendClientPortalInvitationEmail(
      data.email,
      data.name,
      company?.name || "TextileOps Workspace",
      inviteUrl
    );
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
  }

  revalidatePath(`/clients/${data.clientId}`);
  return { success: true, inviteId: invite.id };
}

export async function resendClientInvitation(inviteId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const invite = await prisma.clientInvitation.findFirst({
    where: { id: inviteId, companyId: session.user.companyId }
  });
  if (!invite) throw new Error("Invitation not found.");
  if (invite.acceptedAt) throw new Error("Invitation already accepted.");

  const newToken = crypto.randomBytes(32).toString('hex');
  const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await prisma.clientInvitation.update({
    where: { id: inviteId },
    data: {
      token: newToken,
      expiresAt: newExpiresAt,
      status: "PENDING"
    }
  });

  await logAction(
    session.user.id,
    "CLIENT_INVITATION_RESENT",
    "ClientInvitation",
    inviteId,
    { email: invite.email }
  );

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
    select: { name: true }
  });

  const baseDomain = process.env.NODE_ENV === "production" ? "textileops.com" : "localhost:3000";
  const protocol = process.env.NODE_ENV === "production" ? "https://" : "http://";
  const inviteUrl = `${protocol}clients.${baseDomain}/invite/${newToken}`;

  try {
    await sendClientInvitationEmail(
      invite.email,
      company?.name || "TextileOps Workspace",
      session.user.name || "A coordinator",
      inviteUrl
    );
  } catch (emailError) {
    console.error("Failed to send email:", emailError);
  }

  revalidatePath(`/clients/${invite.clientId}`);
  return { success: true };
}

export async function getClientInvitations(clientId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  return prisma.clientInvitation.findMany({
    where: { clientId, companyId: session.user.companyId },
    include: {
      invitedBy: {
        select: { name: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function disableClientUserAccess(userId: string) {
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
    "CLIENT_DISABLED",
    "User",
    userId,
    { email: user.email }
  );

  if (user.clientId) {
    revalidatePath(`/clients/${user.clientId}`);
  }
  return { success: true };
}

export async function validateClientInvitationToken(token: string) {
  const invite = await prisma.clientInvitation.findUnique({
    where: { token },
    include: {
      company: { select: { name: true } },
      client: { select: { name: true } },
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
    return { valid: false, error: "This invitation has expired. Please ask your coordinator to resend it." };
  }

  return {
    valid: true,
    invite: {
      email: invite.email,
      companyName: invite.company.name,
      clientName: invite.client.name,
      invitedBy: invite.invitedBy.name || "A coordinator",
      companyId: invite.companyId,
      clientId: invite.clientId,
      jobTitle: invite.jobTitle
    }
  };
}

export async function acceptClientInvitation(token: string, password: string, name: string) {
  const validation = await validateClientInvitationToken(token);
  if (!validation.valid || !validation.invite) {
    throw new Error(validation.error || "Invalid invitation token.");
  }

  const { email, companyId, clientId, jobTitle } = validation.invite;

  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const { userId } = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findFirst({
      where: { email: email.toLowerCase().trim() }
    });

    let newUserId = "";
    if (existing) {
      const user = await tx.user.update({
        where: { id: existing.id },
        data: {
          name: name.trim(),
          password: hashedPassword,
          role: "CLIENT" as any,
          companyId: companyId,
          clientId: clientId,
          isActive: true,
          jobTitle: jobTitle,
          emailVerified: new Date()
        }
      });
      newUserId = user.id;
    } else {
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: "CLIENT" as any,
          companyId: companyId,
          clientId: clientId,
          isActive: true,
          jobTitle: jobTitle,
          emailVerified: new Date()
        }
      });
      newUserId = user.id;
    }

    await tx.clientInvitation.update({
      where: { token },
      data: { 
        acceptedAt: new Date(),
        status: "ACCEPTED"
      }
    });

    // Update Client fields
    await tx.client.update({
      where: { id: clientId },
      data: {
        portalEnabled: true,
        acceptedAt: new Date()
      }
    });

    // Ensure ClientMembership is created
    const existingMembership = await tx.clientMembership.findFirst({
      where: { userId: newUserId, clientId }
    });
    if (!existingMembership) {
      await tx.clientMembership.create({
        data: {
          userId: newUserId,
          companyId,
          clientId
        }
      });
    }

    return { userId: newUserId };
  });

  await logAction(
    userId,
    "CLIENT_INVITATION_ACCEPTED",
    "ClientInvitation",
    token,
    { email }
  );

  return { success: true };
}

export async function getClientComments(clientId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const companyId = session.user.companyId;

  // Verify client belongs to company
  const client = await prisma.client.findFirst({
    where: { id: clientId, companyId }
  });
  if (!client) throw new Error("Client not found");

  const isClientUser = session.user.role?.toUpperCase() === 'CLIENT';

  return prisma.comment.findMany({
    where: {
      clientId,
      // Client users can only see shared (non-internal) comments
      ...(isClientUser ? { isInternal: false } : {})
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

export async function createClientComment(clientId: string, content: string, isInternal: boolean) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const companyId = session.user.companyId;

  // Verify client belongs to company
  const client = await prisma.client.findFirst({
    where: { id: clientId, companyId }
  });
  if (!client) throw new Error("Client not found");

  const isClientUser = session.user.role?.toUpperCase() === 'CLIENT';
  if (isClientUser && isInternal) {
    throw new Error("Forbidden: Client portal users cannot create internal comments.");
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      isInternal,
      clientId,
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

export async function getClientMemberships() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return prisma.clientMembership.findMany({
    where: { userId: session.user.id },
    include: {
      company: { select: { name: true } },
      client: { select: { name: true } }
    }
  });
}

export async function switchActiveClient(clientId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  // Verify membership
  const membership = await prisma.clientMembership.findUnique({
    where: {
      userId_clientId: {
        userId: session.user.id,
        clientId
      }
    },
    include: {
      company: { select: { name: true } },
      client: { select: { name: true } }
    }
  });

  if (!membership) throw new Error("Forbidden: You do not belong to this organization.");

  return {
    companyId: membership.companyId,
    companyName: membership.company.name,
    clientId: membership.clientId
  };
}
