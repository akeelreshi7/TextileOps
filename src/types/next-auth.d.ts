import NextAuth, { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      companyId: string;
      companyName: string;
      clientId?: string | null;
      vendorId?: string | null;
      emailVerified?: Date | null;
      onboardingCompleted?: boolean;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string;
    role: string;
    companyId: string;
    companyName: string;
    clientId?: string | null;
    vendorId?: string | null;
    emailVerified?: Date | null;
    onboardingCompleted?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: string;
    companyId: string;
    companyName: string;
    clientId?: string | null;
    vendorId?: string | null;
    emailVerified?: Date | null;
    onboardingCompleted?: boolean;
  }
}
