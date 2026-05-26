import { Sidebar } from "@/components/layout/sidebar";
import { GlobalSearch } from "@/components/layout/global-search";
import { RouteTransitionLoader } from "@/components/layout/route-transition-loader";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-navy-900 text-white">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <RouteTransitionLoader />
        <div className="sticky top-0 z-30 bg-navy-900/80 backdrop-blur-md border-b border-white/[0.04]">
          <div className="px-6 py-3 max-w-[1440px] mx-auto flex items-center justify-between">
            <div />
            <GlobalSearch />
          </div>
        </div>
        <div className="px-6 py-5 max-w-[1440px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
