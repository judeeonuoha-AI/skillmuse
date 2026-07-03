import type { Metadata } from "next";
import { requireProfile } from "@/services/profile.service";
import { getCategories } from "@/services/categories.service";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata: Metadata = { title: "Manage categories" };

export default async function AdminCategoriesPage() {
  await requireProfile("admin");
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Manage categories</h1>
        <p className="text-muted-foreground">Creative categories teachers can list themselves under.</p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
