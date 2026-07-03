import Link from "next/link";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { LogoutButton } from "@/components/shared/logout-button";
import type { NavItem } from "@/lib/nav";
import type { Database } from "@/types/database.types";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export function DashboardShell({
  navItems,
  fullName,
  roleLabel,
  notifications,
  unreadCount,
  children,
}: {
  navItems: NavItem[];
  fullName: string;
  roleLabel: string;
  notifications: Notification[];
  unreadCount: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card md:flex md:flex-col">
        <div className="border-b border-border p-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Skill<span className="text-primary">Muse</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <SidebarNav items={navItems} />
        </div>
        <div className="border-t border-border p-4 space-y-2">
          <div className="text-sm">
            <p className="font-medium">{fullName}</p>
            <p className="text-muted-foreground">{roleLabel}</p>
          </div>
          <LogoutButton className="w-full" />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2 md:hidden">
            <MobileNav items={navItems} />
            <Link href="/" className="text-lg font-semibold tracking-tight">
              Skill<span className="text-primary">Muse</span>
            </Link>
          </div>
          <div className="hidden md:block" />
          <NotificationBell notifications={notifications} unreadCount={unreadCount} />
        </header>
        <main className="flex-1 bg-background p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
