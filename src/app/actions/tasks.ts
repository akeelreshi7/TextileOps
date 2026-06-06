"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { logAction } from "@/lib/audit";
import { revalidatePath } from "next/cache";

export async function getTaskComments(taskId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const isVendorUser = session.user.role?.toUpperCase() === "VENDOR_USER";

  return prisma.comment.findMany({
    where: {
      taskId,
      // Vendor users can only see public (non-internal) comments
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

export async function createTaskComment(taskId: string, content: string, isInternal: boolean) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const isVendorUser = session.user.role?.toUpperCase() === "VENDOR_USER";
  if (isVendorUser && isInternal) {
    throw new Error("Forbidden: Vendor users cannot post internal comments.");
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      isInternal,
      taskId,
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

  await logAction(
    session.user.id,
    "TASK_COMMENT_CREATED",
    "Comment",
    comment.id,
    { taskId }
  );

  return comment;
}

export async function updateTaskStatus(taskId: string, status: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  const task = await prisma.task.update({
    where: { id: taskId },
    data: { status: status as any }
  });

  await logAction(
    session.user.id,
    "TASK_STATUS_UPDATED",
    "Task",
    taskId,
    { status }
  );

  return task;
}

export async function getTaskDeliverables(taskId: string) {
  const session = await auth();
  if (!session?.user?.companyId) throw new Error("Unauthorized");

  return prisma.document.findMany({
    where: { taskId, deletedAt: null },
    orderBy: { createdAt: 'desc' }
  });
}
