"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCategory, deleteCategory } from "@/actions/admin.actions";
import type { Database } from "@/types/database.types";

type Category = Database["public"]["Tables"]["categories"]["Row"];

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleAdd() {
    if (!name.trim()) return;
    setSubmitting(true);
    const result = await createCategory(name);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    setName("");
    router.refresh();
  }

  async function handleDelete(id: number) {
    const result = await deleteCategory(id);
    if (!result.success) {
      toast.error(result.error.message);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-4 max-w-lg">
      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={submitting}>
          Add
        </Button>
      </div>
      <div className="space-y-2">
        {categories.map((category) => (
          <div key={category.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span>{category.name}</span>
            <button onClick={() => handleDelete(category.id)} aria-label="Delete category">
              <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
