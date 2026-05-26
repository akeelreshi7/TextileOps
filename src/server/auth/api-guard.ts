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
      if (session?.user?.companyId) {
        return handler(req, { 
          companyId: session.user.companyId, 
          userId: session.user.id,
          role: session.user.role,
          authType: 'session',
          params: resolvedParams
        });
      }

      // 2. Try API Key Auth (External Integration)
      const authHeader = req.headers.get("x-api-key");
      if (authHeader) {
        const companyId = await ApiKeyService.validateKey(authHeader);
        if (companyId) {
          return handler(req, { 
            companyId, 
            authType: 'api_key',
            params: resolvedParams
          });
        }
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
