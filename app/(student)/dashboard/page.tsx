import { requireProfile } from "@/services/profile.service";

export default async function StudentOverviewPage() {
  const profile = await requireProfile("student");

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Welcome back, {profile.full_name.split(" ")[0]}</h1>
      <p className="text-muted-foreground">Here&apos;s what&apos;s happening with your sessions.</p>
    </div>
  );
}
