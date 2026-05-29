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

        const demoEmail = process.env.NEXT_PUBLIC_DEMO_EMAIL;
        const demoPassword = process.env.NEXT_PUBLIC_DEMO_PASSWORD;
        const isDemoAttempt = process.env.NODE_ENV === "development" && demoEmail && demoPassword && credentials.email === demoEmail && credentials.password === demoPassword;

        let user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: { company: true }
        });

        // Auto-provision demo account to ensure database relations don't crash
        if (!user && isDemoAttempt) {
          const hashedPassword = await bcrypt.hash(demoPassword, 10);
          user = await prisma.user.create({
            data: {
              email: demoEmail,
              password: hashedPassword,
              name: "Akeel Ashraf",
              role: "admin",
              company: {
                create: {
                  name: "TextileOps Demo HQ",
                  plan: "enterprise"
                }
              }
            },
            include: { company: true }
          });
        }

        if (!user || !user.password) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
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
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        domain: process.env.NODE_ENV === "production" ? ".textileops.com" : ".localhost",
      },
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.companyId = user.companyId;
        token.companyName = user.companyName;
        token.clientId = user.clientId;
        token.vendorId = user.vendorId;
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
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
});
