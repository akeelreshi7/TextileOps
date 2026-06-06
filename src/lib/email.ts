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
  sender: EmailSender = 'notifications',
  actionText?: string
) {
  try {
    const fromAddress = process.env.RESEND_FROM_EMAIL || `TextileOps <${SENDER_EMAILS[sender]}>`;
    
    const { data, error } = await resend.emails.send({
      from: fromAddress,
      to: [toEmail],
      subject: title,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; color: #1f2937;">
          <div style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center;">
            <div style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 8px 12px; border-radius: 6px; font-weight: 800; font-size: 14px;">T</div>
            <span style="font-size: 18px; font-weight: 700; margin-left: 10px; color: #0f172a; letter-spacing: -0.02em;">TextileOps</span>
          </div>
          
          <h2 style="color: #0f172a; margin-bottom: 16px; font-size: 20px; font-weight: 600; letter-spacing: -0.01em;">${title}</h2>
          <div style="color: #374151; line-height: 1.6; font-size: 14px; margin-bottom: 28px; white-space: pre-line;">${message}</div>
          
          ${actionLink ? `
            <div style="margin: 28px 0;">
              <a href="${actionLink}" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 13px; display: inline-block;">
                ${actionText || 'View Details'}
              </a>
            </div>
          ` : ''}
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #f3f4f6; font-size: 11px; color: #9ca3af; line-height: 1.5;">
            This is an automated notification from your TextileOps account. <br/>
            Please do not reply directly to this email.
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

export async function sendClientPortalInvitationEmail(
  toEmail: string,
  contactName: string,
  companyName: string,
  inviteUrl: string
) {
  const subject = `You've Been Invited to Collaborate with ${companyName} on TextileOps`;
  const body = `Hello ${contactName},

${companyName} has invited you to collaborate through TextileOps, a secure manufacturing and sample approval platform.

You have been granted access to review samples, approve specifications, request revisions, download shared documents, and communicate with the production team.

To activate your account and access your client portal, please click the button below:`;

  return sendNotificationEmail(toEmail, subject, body, inviteUrl, 'team', 'Activate Account');
}

export async function sendNewSampleReviewEmail(
  toEmail: string,
  contactName: string,
  companyName: string,
  sampleName: string,
  portalUrl: string
) {
  const subject = `Sample Review Requested: ${sampleName}`;
  const body = `Hello ${contactName},

A new sample has been submitted by ${companyName} and is awaiting your review on the TextileOps Client Portal.

Please click the button below to view the sample details and sign off.`;

  return sendNotificationEmail(toEmail, subject, body, portalUrl, 'approvals', 'Open Client Portal');
}

export async function sendActivateAndReviewEmail(
  toEmail: string,
  contactName: string,
  companyName: string,
  sampleName: string,
  inviteAndReviewUrl: string
) {
  const subject = `You've Been Invited to Collaborate with ${companyName} on TextileOps`;
  const body = `Hello ${contactName},

${companyName} has invited you to collaborate through TextileOps and has submitted a new sample for your review and sign-off.

To activate your account and review this sample, please click the button below:`;

  return sendNotificationEmail(toEmail, subject, body, inviteAndReviewUrl, 'team', 'Activate Account & Review Sample');
}

export async function sendReminderEmail(
  toEmail: string,
  contactName: string,
  companyName: string,
  sampleName: string,
  portalUrl: string
) {
  const subject = `Reminder: Sample Review Pending for ${sampleName}`;
  const body = `Hello ${contactName},

This is a friendly reminder to review and sign off the fabric specifications for "${sampleName}" on the TextileOps Client Portal.`;

  return sendNotificationEmail(toEmail, subject, body, portalUrl, 'reminders', 'Open Client Portal');
}

export async function sendApprovalEmail(toEmail: string, sampleName: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `Sample Review Requested: ${sampleName}`,
    `A new approval workflow has been initiated for the sample "${sampleName}". Please review the details in the client portal to proceed.`,
    `${process.env.NEXTAUTH_URL}/client/approvals/${id}`,
    'approvals',
    'Open Client Portal'
  );
}

export async function sendRevisionEmail(toEmail: string, sampleName: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `Revision Requested for ${sampleName}`,
    `Revisions have been requested for "${sampleName}". Please check the comments and update the sample.`,
    `${process.env.NEXTAUTH_URL}/samples/${id}`,
    'approvals',
    'View Sample'
  );
}

export async function sendTaskEmail(toEmail: string, taskTitle: string, id: string) {
  return sendNotificationEmail(
    toEmail,
    `New Task Assigned: ${taskTitle}`,
    `You have been assigned a new task: "${taskTitle}".`,
    `${process.env.NEXTAUTH_URL}/tasks`,
    'notifications',
    'View Tasks'
  );
}

export async function sendTeamInvitationEmail(
  toEmail: string,
  role: string,
  companyName: string,
  inviterName: string,
  inviteUrl: string
) {
  return sendNotificationEmail(
    toEmail,
    `You've Been Invited To Join TextileOps`,
    `${inviterName} from ${companyName} invited you to join TextileOps.\n\nRole:\n${role}`,
    inviteUrl,
    'team',
    'Accept Invitation'
  );
}

export async function sendVendorInvitationEmail(
  toEmail: string,
  companyName: string,
  vendorName: string,
  inviterName: string,
  inviteUrl: string
) {
  return sendNotificationEmail(
    toEmail,
    `You've been invited as a Vendor Partner in TextileOps`,
    `You have been invited by ${inviterName} as a Vendor Partner representing ${vendorName} in ${companyName}. Click the button below to accept the invitation and set up your account.`,
    inviteUrl,
    'team',
    'Accept Invitation'
  );
}

export async function sendClientInvitationEmail(
  toEmail: string,
  companyName: string,
  inviterName: string,
  inviteUrl: string
) {
  return sendNotificationEmail(
    toEmail,
    `You've Been Invited to Collaborate with ${companyName} on TextileOps`,
    `You have been invited by ${inviterName} to collaborate through TextileOps with ${companyName}. Click the button below to accept the invitation and set up your account.`,
    inviteUrl,
    'team',
    'Accept Invitation'
  );
}

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string) {
  return sendNotificationEmail(
    toEmail,
    `Reset Your TextileOps Password`,
    `We received a request to reset the password for your TextileOps account. If you made this request, please click the button below to choose a new password. \n\nIf you did not make this request, you can safely ignore this email.`,
    resetUrl,
    'security',
    'Reset Password'
  );
}

export async function sendProductionOrderAssignedEmail(
  toEmail: string,
  vendorName: string,
  poNumber: string,
  sampleName: string,
  orderUrl: string
) {
  return sendNotificationEmail(
    toEmail,
    `New Production Order Assigned: ${poNumber}`,
    `Hello ${vendorName},\n\nA new production order (${poNumber}) for "${sampleName}" has been assigned to you and is ready for production.\n\nPlease log in to your vendor portal to review the order specifications and start production.`,
    orderUrl,
    'notifications',
    'View Production Order'
  );
}

export async function sendQaSubmissionReceivedEmail(
  toEmail: string,
  internalTeamName: string,
  vendorName: string,
  poNumber: string,
  reviewUrl: string
) {
  return sendNotificationEmail(
    toEmail,
    `QA Submission Received for PO ${poNumber}`,
    `Hello ${internalTeamName},\n\nThe vendor ${vendorName} has submitted a QA inspection for production order ${poNumber}.\n\nPlease review the submission and provide your approval or feedback.`,
    reviewUrl,
    'approvals',
    'Review QA Submission'
  );
}

export async function sendVerificationEmail(toEmail: string, verifyUrl: string) {
  return sendNotificationEmail(
    toEmail,
    `Verify Your TextileOps Account`,
    `Welcome to TextileOps! Your 7-day free trial is almost ready.\n\nPlease click the button below to verify your email address and set up your workspace.`,
    verifyUrl,
    'security',
    'Verify Email'
  );
}
