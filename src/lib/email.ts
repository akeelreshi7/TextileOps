import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');

export async function sendNotificationEmail(
  toEmail: string,
  title: string,
  message: string,
  actionLink?: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: 'TextileOps <notifications@textileops.com>',
      to: [toEmail],
      subject: title,
      html: `
        <div style="font-family: sans-serif; max-w-xl mx-auto; background-color: #f9fafb; padding: 30px; border-radius: 12px; border: 1px solid #e2e8f0;">
          <div style="margin-bottom: 24px;">
            <div style="display: inline-block; background-color: #00D1C1; color: #05070A; padding: 8px 12px; border-radius: 6px; font-weight: 900; font-size: 14px;">T</div>
            <span style="font-size: 18px; font-weight: bold; margin-left: 10px; color: #0f172a;">TextileOps</span>
          </div>
          <h2 style="color: #0f172a; margin-bottom: 16px;">${title}</h2>
          <p style="color: #334155; line-height: 1.6; font-size: 16px;">${message}</p>
          ${actionLink ? `
            <div style="margin: 32px 0;">
              <a href="${actionLink}" style="background-color: #00D1C1; color: #05070A; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
                View Details
              </a>
            </div>
          ` : ''}
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="color: #64748b; font-size: 12px;">This is an automated notification from your TextileOps account. You can manage your email preferences in <a href="https://textileops.com/settings" style="color: #00D1C1; text-decoration: none;">Settings</a>.</p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend API Error:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (err) {
    console.error("Failed to send email:", err);
    return { success: false, error: err };
  }
}

export async function sendApprovalNotification(
  toEmail: string, 
  clientName: string, 
  sampleName: string,
  approvalLink: string
) {
  return sendNotificationEmail(
    toEmail,
    `Action Required: New Sample Approval for ${sampleName}`,
    `Hello ${clientName}, a new sample (${sampleName}) is ready for your review and approval.`,
    approvalLink
  );
}
