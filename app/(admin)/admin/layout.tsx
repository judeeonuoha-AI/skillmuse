import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { ADMIN_NAV } from "@/lib/nav";
import { requireProfile } from "@/services/profile.service";
import { getNotifications, getUnreadNotificationCount } from "@/services/notifications.service";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile("admin");
  const [notifications, unreadCount] = await Promise.all([
    getNotifications(profile.id),
    getUnreadNotificationCount(profile.id),
  ]);

  return (
    <DashboardShell
      navItems={ADMIN_NAV}
      fullName={profile.full_name}
      roleLabel="Admin"
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
