import { notFound } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { AcceptInviteForm } from "./AcceptInviteForm";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const invitation = await prisma.teamInvitation.findUnique({
    where: { token },
    include: { company: true }
  });

  if (!invitation) {
    return notFound();
  }

  if (invitation.status !== "PENDING" || invitation.expiresAt < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950 p-6">
        <div className="bg-navy-900 border border-white/5 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
          <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-rose-500 text-2xl font-black">!</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Invalid or Expired Link</h1>
          <p className="text-text-muted mb-8 font-medium">
            This invitation link is no longer valid. It may have expired, or it has already been used. Please contact your administrator for a new invitation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 p-6">
      <div className="bg-navy-900 border border-white/5 rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-block bg-navy-955 px-4 py-1.5 rounded-full border border-white/10 text-xs font-black text-brand-teal uppercase tracking-widest mb-6">
            TextileOps Team Invitation
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Join {invitation.company.name}
          </h1>
          <p className="text-text-muted font-medium">
            You've been invited to join the team as a <span className="text-white font-bold">{invitation.role.replace('_', ' ')}</span>
            {invitation.jobTitle ? ` (${invitation.jobTitle})` : ''}.
          </p>
        </div>

        <AcceptInviteForm token={token} email={invitation.email} />
      </div>
    </div>
  );
}
