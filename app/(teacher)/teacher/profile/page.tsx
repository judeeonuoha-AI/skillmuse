import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getCategories } from "@/services/categories.service";
import { getOwnTeacherProfile, getOwnTeacherCategoryIds } from "@/services/teachers.service";
import { TeacherProfileForm } from "@/components/forms/teacher-profile-form";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Profile settings" };

export default async function TeacherProfilePage() {
  const profile = await requireProfile("teacher");
  const [categories, teacherProfile, categoryIds] = await Promise.all([
    getCategories(),
    getOwnTeacherProfile(profile.id),
    getOwnTeacherCategoryIds(profile.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile settings</h1>
        <p className="text-muted-foreground">
          Complete your profile so students can discover and book you.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant={teacherProfile?.is_approved ? "default" : "secondary"}>
          {teacherProfile?.is_approved ? "Approved by admin" : "Pending admin approval"}
        </Badge>
      </div>

      <TeacherProfileForm
        categories={categories}
        existingProfile={teacherProfile}
        existingCategoryIds={categoryIds}
      />
    </div>
  );
}
