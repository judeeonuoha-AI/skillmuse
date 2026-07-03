import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { TEACHER_NAV } from "@/lib/nav";
import { requireProfile } from "@/services/profile.service";
import { getNotifications, getUnreadNotificationCount } from "@/services/notifications.service";

export default async function TeacherDashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile("teacher");
  const [notifications, unreadCount] = await Promise.all([
    getNotifications(profile.id),
    getUnreadNotificationCount(profile.id),
  ]);

  return (
    <DashboardShell
      navItems={TEACHER_NAV}
      fullName={profile.full_name}
      roleLabel="Teacher"
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
