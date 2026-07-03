export type NavItem = { label: string; href: string };

export const STUDENT_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "Sessions", href: "/dashboard/sessions" },
  { label: "Saved teachers", href: "/dashboard/saved" },
  { label: "Subscription", href: "/dashboard/subscription" },
  { label: "Payments", href: "/dashboard/payments" },
  { label: "Reviews", href: "/dashboard/reviews" },
  { label: "Notifications", href: "/dashboard/notifications" },
  { label: "Settings", href: "/dashboard/settings" },
];

export const TEACHER_NAV: NavItem[] = [
  { label: "Today", href: "/teacher" },
  { label: "Calendar", href: "/teacher/calendar" },
  { label: "Availability", href: "/teacher/availability" },
  { label: "Earnings", href: "/teacher/earnings" },
  { label: "Students", href: "/teacher/students" },
  { label: "Reviews", href: "/teacher/reviews" },
  { label: "Subscription", href: "/teacher/subscription" },
  { label: "Profile", href: "/teacher/profile" },
];

export const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/admin" },
  { label: "Teachers", href: "/admin/teachers" },
  { label: "Categories", href: "/admin/categories" },
  { label: "Subscriptions", href: "/admin/subscriptions" },
  { label: "Bookings", href: "/admin/bookings" },
  { label: "Reports", href: "/admin/reports" },
  { label: "Settings", href: "/admin/settings" },
];
