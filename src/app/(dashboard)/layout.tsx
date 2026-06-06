import { Sidebar } from "@/components/layout/sidebar";
import { GlobalSearch } from "@/components/layout/global-search";
import { RouteTransitionLoader } from "@/components/layout/route-transition-loader";
import { ReadonlyProvider } from "@/components/providers/readonly-provider";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { PlanService } from "@/server/services/plan.service";
import { WorkspaceArchived } from "./workspace-archived";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.companyId) {
    redirect("/login");
  }

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
    select: { status: true, trialEndsAt: true },
  });

  if (!company) {
    redirect("/login");
  }

  // Handle DELETED state intercept
  if (company.status === "DELETED") {
    return <WorkspaceArchived />;
  }

  const isReadOnly = await PlanService.isWorkspaceReadOnly(session.user.companyId);

  // Compute days until retention if trial expired
  let retentionDays = 0;
  if (isReadOnly && company.status === "TRIAL_EXPIRED" && company.trialEndsAt) {
    // Arbitrary retention rule: 45 days after trialEndsAt
    const retentionDate = new Date(company.trialEndsAt);
    retentionDate.setDate(retentionDate.getDate() + 45);
    const now = new Date();
    retentionDays = Math.max(0, Math.ceil((retentionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  }

  return (
    <ReadonlyProvider
      isReadOnly={isReadOnly}
      status={company.status}
      trialEndsAt={company.trialEndsAt}
    >
      <div className="flex min-h-screen bg-navy-900 text-white">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <RouteTransitionLoader />
          <div className="sticky top-0 z-30 bg-navy-900/80 backdrop-blur-md border-b border-white/[0.04]">
            <div className="px-6 py-3 max-w-[1440px] mx-auto flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {/* Optional left-side header content */}
                {isReadOnly && company.status === "TRIAL_EXPIRED" && (
                  <>
                    <div className="px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20 text-[10px] font-black uppercase tracking-widest text-red-400 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      Workspace Status: TRIAL EXPIRED - Read Only Mode Active
                    </div>
                    <div className="px-2.5 py-1 rounded-md bg-orange-500/10 border border-orange-500/20 text-[10px] font-black uppercase tracking-widest text-orange-400">
                      Data Retention: {retentionDays} Days Remaining
                    </div>
                  </>
                )}
                {isReadOnly && company.status === "SUSPENDED" && (
                  <div className="px-2.5 py-1 rounded-md bg-rose-500/10 border border-rose-500/20 text-[10px] font-black uppercase tracking-widest text-rose-400 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                    Workspace Status: SUSPENDED - Read Only Mode Active
                  </div>
                )}
                {company.status === "PAST_DUE" && (
                  <div className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-[10px] font-black uppercase tracking-widest text-amber-500 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    Subscription Past Due
                  </div>
                )}
              </div>
              <GlobalSearch />
            </div>
          </div>
          <div className="px-6 py-5 max-w-[1440px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ReadonlyProvider>
  );
}
