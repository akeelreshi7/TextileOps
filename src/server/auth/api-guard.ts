import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ApiKeyService } from "../services/api-key.service";

export type AuthenticatedContext = {
  companyId: string;
  authType: 'session' | 'api_key';
  userId?: string;
  role?: string;
};

/**
 * Higher-order function to protect API routes.
 * Supports both Session (internal) and API Key (external) authentication.
 */
export function withApiGuard(handler: (req: Request, context: AuthenticatedContext & { params: any }) => Promise<NextResponse>) {
  return async (req: Request, { params }: { params: any }) => {
    try {
      const resolvedParams = await params;
      // 1. Try Session Auth (Internal Dashboard)
      const session = await auth();
      let companyIdToUse: string | null = null;
      let authTypeToUse: 'session' | 'api_key' | null = null;
      let userIdToUse: string | undefined = undefined;
      let roleToUse: string | undefined = undefined;

      if (session?.user?.companyId) {
        companyIdToUse = session.user.companyId;
        authTypeToUse = 'session';
        userIdToUse = session.user.id;
        roleToUse = session.user.role;
      }

      // 2. Try API Key Auth (External Integration)
      if (!companyIdToUse) {
        const authHeader = req.headers.get("x-api-key");
        if (authHeader) {
          const validatedCompanyId = await ApiKeyService.validateKey(authHeader);
          if (validatedCompanyId) {
            companyIdToUse = validatedCompanyId;
            authTypeToUse = 'api_key';
          }
        }
      }

      if (companyIdToUse && authTypeToUse) {
        // Enforce Trial Limits for Mutations
        if (req.method !== 'GET') {
          const { checkTrialExpiration } = require("@/lib/permissions");
          const trialCheck = await checkTrialExpiration(companyIdToUse);
          if (trialCheck.expired) {
            return NextResponse.json({ error: "Trial Expired. Your workspace is read-only. Please upgrade to continue creating or editing data." }, { status: 403 });
          }
        }

        return handler(req, { 
          companyId: companyIdToUse, 
          userId: userIdToUse,
          role: roleToUse,
          authType: authTypeToUse,
          params: resolvedParams
        });
      }


      return NextResponse.json(
        { error: "Unauthorized. Valid session or x-api-key header required." }, 
        { status: 401 }
      );
    } catch (error) {
      console.error("API Guard Error:", error);
      return NextResponse.json(
        { error: "Internal Server Error" }, 
        { status: 500 }
      );
    }
  };
}
