import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { STUDENT_NAV } from "@/lib/nav";
import { requireProfile } from "@/services/profile.service";
import { getNotifications, getUnreadNotificationCount } from "@/services/notifications.service";

export default async function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile("student");
  const [notifications, unreadCount] = await Promise.all([
    getNotifications(profile.id),
    getUnreadNotificationCount(profile.id),
  ]);

  return (
    <DashboardShell
      navItems={STUDENT_NAV}
      fullName={profile.full_name}
      roleLabel="Student"
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
