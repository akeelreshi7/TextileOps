import { Metadata } from 'next';

import { validateVendorInvitationToken } from "@/app/actions/vendors";

export async function generateMetadata(
  { params }: { params: Promise<{ token: string }> }
): Promise<Metadata> {
  const { token } = await params;
  const result = await validateVendorInvitationToken(token);

  if (!result.valid || !result.invite) {
    return {
      title: "Invalid Invitation | TextileOps Portal",
      description: "This invitation is invalid or has expired.",
    };
  }

  return {
    title: `Accept Invitation from ${result.invite.companyName} | TextileOps`,
    description: `You have been invited to join ${result.invite.companyName} as a Vendor Partner on TextileOps.`,
  };
}

import React from 'react';
import InviteFormVendor from "./invite-form-vendor";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";

interface VendorInvitePageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ redirect?: string }>;
}

export default async function VendorInvitePage({ params, searchParams }: VendorInvitePageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const token = resolvedParams.token;
  const redirectUrl = resolvedSearchParams?.redirect;

  const result = await validateVendorInvitationToken(token);

  if (!result.valid || !result.invite) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4">

        <div className="w-full max-w-md bg-navy-800 p-8 rounded-3xl border border-red-500/20 shadow-2xl text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/10 text-red-500 mb-6">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold mb-4 text-white">Invitation Error</h1>
          <p className="text-text-muted mb-8 leading-relaxed">
            {result.error || "The invitation token is invalid, expired, or has already been used."}
          </p>
          <Link
            href="/login"
            className="inline-block w-full bg-navy-900 border border-white/10 text-white py-3 rounded-xl font-bold hover:bg-navy-950 transition-all text-center"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const { email, companyName, vendorName, invitedBy } = result.invite;

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900 p-4">
      <title>Accept Invitation | TextileOps Portal</title>
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-teal text-navy-900 font-black text-2xl mb-4">
            T
          </div>
          <h1 className="text-2xl font-bold mb-1 text-white">Join {companyName}</h1>
          <p className="text-text-muted text-sm">
            Invited by <span className="text-white font-medium">{invitedBy}</span> to represent <span className="text-brand-teal font-medium">{vendorName}</span>
          </p>
        </div>

        <InviteFormVendor token={token} email={email} redirectUrl={redirectUrl} />
      </div>
    </div>
  );
}
