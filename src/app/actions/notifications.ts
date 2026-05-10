"use server";

import { sendNotificationEmail } from '@/lib/email';

export async function triggerNotificationEmail(
  toEmail: string,
  title: string,
  message: string,
  actionLink?: string
) {
  return await sendNotificationEmail(toEmail, title, message, actionLink);
}
