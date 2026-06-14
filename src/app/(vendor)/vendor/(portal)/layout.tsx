import { VendorSidebar } from "@/components/layout/vendor-sidebar";
import { RouteTransitionLoader } from "@/components/layout/route-transition-loader";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";

export default async function VendorPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Guard access within Layout (double security)
  if (!session?.user) {
    redirect("/login");
  }

  const role = session.user.role?.toUpperCase();
  if (role !== "VENDOR" && role !== "VENDOR_USER" && role !== "ADMIN") {
    redirect("/login");
  }

  const dbMemberships = await prisma.vendorMembership.findMany({
    where: { userId: session.user.id },
    include: { company: true }
  });

  const memberships = dbMemberships.map((m: any) => ({
    companyId: m.companyId,
    companyName: m.company.name,
    portalId: m.vendorId,
  }));

  return (
    <div className="flex min-h-screen bg-navy-900 text-white font-sans selection:bg-orange-500 selection:text-navy-900">
      <VendorSidebar memberships={memberships} />
      <main className="flex-1 overflow-y-auto">
        <RouteTransitionLoader />
        {/* Simple Top Header */}
        <header className="sticky top-0 z-30 bg-navy-900/80 backdrop-blur-md border-b border-white/[0.04] py-4 px-8">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between">
            <h1 className="text-sm font-bold text-slate-300">
              Supplier Hub: <span className="text-white">{session.user.name}</span>
            </h1>
            <div className="text-xs text-orange-400 font-bold uppercase tracking-wider">
              {session.user.companyName} Supply Network
            </div>
          </div>
        </header>
        <div className="px-8 py-6 max-w-[1440px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
