import type { Metadata } from "next";
import Link from "next/link";
import { searchTeachers } from "@/services/teachers.service";
import { getCategories } from "@/services/categories.service";
import { TeacherFilters } from "@/components/teachers/teacher-filters";
import { TeacherCard } from "@/components/teachers/teacher-card";
import { nairaToKobo } from "@/utils/format";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export const metadata: Metadata = { title: "Find a teacher" };

const PAGE_SIZE = 12;

export default async function TeachersSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? "1") || 1;

  const [{ teachers, total }, categories] = await Promise.all([
    searchTeachers({
      name: params.name,
      categoryId: params.categoryId ? Number(params.categoryId) : undefined,
      minRateKobo: params.minRate ? nairaToKobo(Number(params.minRate)) : undefined,
      maxRateKobo: params.maxRate ? nairaToKobo(Number(params.maxRate)) : undefined,
      minExperience: params.minExperience ? Number(params.minExperience) : undefined,
      language: params.language,
      minRating: params.minRating ? Number(params.minRating) : undefined,
      dayOfWeek: params.dayOfWeek !== undefined ? Number(params.dayOfWeek) : undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    getCategories(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(targetPage: number) {
    const p = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined) as [string, string][],
    );
    p.set("page", String(targetPage));
    return `/teachers?${p.toString()}`;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Find a teacher</h1>
        <p className="text-muted-foreground">
          {total} teacher{total === 1 ? "" : "s"} ready to help you grow.
        </p>
      </div>

      <TeacherFilters categories={categories} />

      {teachers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No teachers match your filters yet. Try broadening your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <TeacherCard key={teacher.teacher_id} teacher={teacher} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href={page > 1 ? pageHref(page - 1) : undefined} />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink href={pageHref(p)} isActive={p === page}>
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext href={page < totalPages ? pageHref(page + 1) : undefined} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Not finding what you need? <Link href="/signup" className="text-primary hover:underline">Become a teacher</Link> yourself.
      </p>
    </div>
  );
}
