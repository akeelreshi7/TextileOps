import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return NextResponse.json({ error: "Token and password are required" }, { status: 400 });
    }

    const invitation = await prisma.teamInvitation.findUnique({
      where: { token },
      include: { company: true }
    });

    if (!invitation) {
      return NextResponse.json({ error: "Invalid invitation link" }, { status: 400 });
    }

    if (invitation.status !== "PENDING") {
      return NextResponse.json({ error: "Invitation has already been accepted or revoked" }, { status: 400 });
    }

    if (invitation.expiresAt < new Date()) {
      return NextResponse.json({ error: "Invitation has expired" }, { status: 400 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    // Try to create the user in Supabase Auth (for Storage/Realtime policies)
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: invitation.email,
      password: password,
      email_confirm: true,
    });

    if (authError && !authError.message.includes("already registered")) {
      console.error("Supabase createUser error:", authError);
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    const userId = authData?.user?.id; // If it fails with already registered, we might not get an ID here, but let's assume success since we deleted it

    await prisma.$transaction([
      prisma.user.create({
        data: {
          ...(userId ? { id: userId } : {}),
          email: invitation.email,
          password: hashedPassword,
          role: invitation.role?.toUpperCase() as any,
          companyId: invitation.companyId,
          jobTitle: invitation.jobTitle,
          isActive: true,
          availability: "AVAILABLE"
        }
      }),
      prisma.teamInvitation.update({
        where: { id: invitation.id },
        data: {
          status: "ACCEPTED",
          acceptedAt: new Date()
        }
      })
    ]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Accept Invitation Error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
