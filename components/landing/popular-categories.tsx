import Link from "next/link";
import type { Database } from "@/types/database.types";

type Category = Database["public"]["Tables"]["categories"]["Row"];

export function PopularCategories({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <h2 className="text-center text-3xl font-semibold tracking-tight">Popular Categories</h2>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/teachers?categoryId=${category.id}`}
            className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
          >
            {category.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
