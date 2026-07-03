"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DAY_NAMES } from "@/lib/constants";
import type { Database } from "@/types/database.types";

type Category = Database["public"]["Tables"]["categories"]["Row"];

const ANY = "any";

export function TeacherFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState(searchParams.get("name") ?? "");

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === ANY) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`/teachers?${params.toString()}`);
  }

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-1.5 lg:col-span-2">
        <Label htmlFor="name">Search by name</Label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam("name", name);
          }}
        >
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ada Obi"
          />
        </form>
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          value={searchParams.get("categoryId") ?? ANY}
          onValueChange={(value) => updateParam("categoryId", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Any category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any category</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Available on</Label>
        <Select
          value={searchParams.get("dayOfWeek") ?? ANY}
          onValueChange={(value) => updateParam("dayOfWeek", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Any day" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any day</SelectItem>
            {DAY_NAMES.map((day, index) => (
              <SelectItem key={day} value={String(index)}>
                {day}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Min. experience (years)</Label>
        <Input
          type="number"
          min={0}
          defaultValue={searchParams.get("minExperience") ?? ""}
          onBlur={(e) => updateParam("minExperience", e.target.value)}
          placeholder="Any"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Min. rate (NGN/hr)</Label>
        <Input
          type="number"
          min={0}
          defaultValue={searchParams.get("minRate") ?? ""}
          onBlur={(e) => updateParam("minRate", e.target.value)}
          placeholder="Any"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Max. rate (NGN/hr)</Label>
        <Input
          type="number"
          min={0}
          defaultValue={searchParams.get("maxRate") ?? ""}
          onBlur={(e) => updateParam("maxRate", e.target.value)}
          placeholder="Any"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Language</Label>
        <Input
          defaultValue={searchParams.get("language") ?? ""}
          onBlur={(e) => updateParam("language", e.target.value)}
          placeholder="e.g. English"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Min. rating</Label>
        <Select
          value={searchParams.get("minRating") ?? ANY}
          onValueChange={(value) => updateParam("minRating", value)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Any rating" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>Any rating</SelectItem>
            {[4, 3, 2, 1].map((r) => (
              <SelectItem key={r} value={String(r)}>
                {r}+ stars
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-end">
        <Button variant="outline" onClick={() => router.push("/teachers")} className="w-full">
          Clear filters
        </Button>
      </div>
    </div>
  );
}
