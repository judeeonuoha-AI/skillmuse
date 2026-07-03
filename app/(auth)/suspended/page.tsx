import type { Metadata } from "next";
import { LogoutButton } from "@/components/shared/logout-button";

export const metadata: Metadata = { title: "Account suspended" };

export default function SuspendedPage() {
  return (
    <div className="space-y-6 text-center">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Account suspended</h1>
        <p className="text-sm text-muted-foreground">
          Your account has been suspended. If you believe this is a mistake, please
          contact SkillMuse support.
        </p>
      </div>
      <LogoutButton />
    </div>
  );
}
