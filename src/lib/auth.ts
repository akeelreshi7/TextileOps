import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/server/db/prisma";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        let user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: { company: true }
        });

        if (!user || !user.password) {
          return null;
        }

        if (!user.emailVerified) {
          throw new Error("Please verify your email address before logging in.");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        // Update last login timestamp
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() }
        }).catch(err => console.error("Failed to update lastLoginAt:", err));

        if (user.clientId) {
          await prisma.client.update({
            where: { id: user.clientId },
            data: { lastLoginAt: new Date() }
          }).catch(err => console.error("Failed to update Client lastLoginAt:", err));
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          companyId: user.companyId || "",
          companyName: user.company?.name || "TextileOps", // Inject company name
          clientId: user.clientId,
          vendorId: user.vendorId,
          emailVerified: user.emailVerified,
          onboardingCompleted: user.onboardingCompleted,
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? `__Secure-authjs.session-token` : `authjs.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        ...(process.env.NODE_ENV === "production" ? { domain: ".textileops.com" } : {}),
      },
    },
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.companyId = user.companyId;
        token.companyName = user.companyName;
        token.clientId = user.clientId;
        token.vendorId = user.vendorId;
        token.emailVerified = user.emailVerified;
        token.onboardingCompleted = user.onboardingCompleted;
      }
      if (trigger === "update" && session) {
        if (session.companyId) token.companyId = session.companyId;
        if (session.companyName) token.companyName = session.companyName;
        if (session.clientId) token.clientId = session.clientId;
        if (session.vendorId) token.vendorId = session.vendorId;
        if (session.onboardingCompleted !== undefined) token.onboardingCompleted = session.onboardingCompleted;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
        session.user.companyId = token.companyId as string;
        session.user.companyName = token.companyName as string;
        session.user.clientId = token.clientId as string;
        session.user.vendorId = token.vendorId as string;
        session.user.emailVerified = token.emailVerified as Date | null;
        session.user.onboardingCompleted = token.onboardingCompleted as boolean;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
});
