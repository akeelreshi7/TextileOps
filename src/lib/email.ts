import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_123456789');

type EmailSender = 'notifications' | 'approvals' | 'alerts' | 'reminders' | 'security' | 'team';

const SENDER_EMAILS: Record<EmailSender, string> = {
  notifications: 'notifications@textileops.com',
  approvals: 'approvals@textileops.com',
  alerts: 'alerts@textileops.com',
  reminders: 'reminders@textileops.com',
  security: 'security@textileops.com',
  team: 'team@textileops.com',
};

export async function sendNotificationEmail(
  toEmail: string,
  title: string,
  message: string,
  actionLink?: string,
  sender: EmailSender = 'notifications'
) {
  try {
    const fromAddress = `TextileOps <${SENDER_EMAILS[sender]}>`;
    
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      subject: title,
      html: `
        <div style="font-family: sans-serif; max-w-xl mx-auto; background-color: #ffffff; padding: 40px; border-radius: 16px; border: 1px solid #f1f5f9; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);">
          <div style="margin-bottom: 32px;">
            <div style="display: inline-block; background-color: #1FA971; color: #0F1115; padding: 10px 14px; border-radius: 8px; font-weight: 900; font-size: 16px;">T</div>
            <span style="font-size: 20px; font-weight: 800; margin-left: 12px; color: #0f172a; letter-spacing: -0.025em;">TextileOps</span>
          </div>
          
          <h2 style="color: #0f172a; margin-bottom: 16px; font-size: 24px; font-weight: 700; letter-spacing: -0.025em;">${title}</h2>
          <p style="color: #475569; line-height: 1.7; font-size: 16px; margin-bottom: 32px;">${message}</p>
          
          ${actionLink ? `
            <div style="margin: 32px 0;">
              <a href="${actionLink}" style="background-color: #1FA971; color: #0F1115; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block; transition: all 0.2s ease;">
                View Details
              </a>
            </div>
          ` : ''}
          
          <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #f1f5f9;">
            <p style="color: #94a3b8; font-size: 12px; line-height: 1.5;">
              This is an automated notification from your TextileOps account. <br/>
              You can manage your notification preferences in your 
              <a href="${process.env.NEXTAUTH_URL}/settings" style="color: #1FA971; text-decoration: none; font-weight: 600;">Account Settings</a>.
            </p>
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

export async function sendApprovalEmail(toEmail: string, sampleName: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `New Approval Request: ${sampleName}`,
    `A new approval workflow has been initiated for the sample "${sampleName}". Please review the details to proceed.`,
    `${process.env.NEXTAUTH_URL}/approvals/${id}`,
    'approvals'
  );
}

export async function sendRevisionEmail(toEmail: string, sampleName: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `Revision Requested: ${sampleName}`,
    `Revisions have been requested for "${sampleName}". Please check the comments and update the sample.`,
    `${process.env.NEXTAUTH_URL}/samples/${id}`,
    'approvals'
  );
}

export async function sendTaskEmail(toEmail: string, taskTitle: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `New Task Assigned: ${taskTitle}`,
    `You have been assigned a new task: "${taskTitle}".`,
    `${process.env.NEXTAUTH_URL}/tasks`,
    'notifications'
  );
}

export async function sendInvitationEmail(toEmail: string, role: string, companyName: string) {
  const inviteUrl = `${process.env.NEXTAUTH_URL}/login`;
  return sendNotificationEmail(
    toEmail,
    `You've been invited to join ${companyName} on TextileOps`,
    `You have been invited to join the ${companyName} workspace on TextileOps as a ${role}. Click the link below to sign in or create your account.`,
    inviteUrl,
    'team'
  );
}
