"use client";

import { useState } from "react";
import { useFieldArray, useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";
import { setWeeklyAvailability } from "@/actions/availability.actions";
import type { AvailabilityRuleInput } from "@/utils/validation/booking.schema";
import { DAY_NAMES } from "@/lib/constants";

type FormValues = { rules: AvailabilityRuleInput[] };

export function AvailabilityEditor({ initialRules }: { initialRules: AvailabilityRuleInput[] }) {
  const [submitting, setSubmitting] = useState(false);
  const { control, register, handleSubmit } = useForm<FormValues>({
    defaultValues: { rules: initialRules },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "rules" });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    const result = await setWeeklyAvailability(values.rules);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Availability saved.");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
      <div className="space-y-3">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2 rounded-md border border-border p-3">
            <Controller
              control={control}
              name={`rules.${index}.dayOfWeek`}
              render={({ field: dayField }) => (
                <Select
                  value={String(dayField.value)}
                  onValueChange={(value) => dayField.onChange(Number(value))}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Day" />
                  </SelectTrigger>
                  <SelectContent>
                    {DAY_NAMES.map((day, i) => (
                      <SelectItem key={day} value={String(i)}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />

            <Input type="time" className="w-32" {...register(`rules.${index}.startTime`)} />
            <span className="text-muted-foreground">to</span>
            <Input type="time" className="w-32" {...register(`rules.${index}.endTime`)} />

            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} aria-label="Remove">
              <Trash2 className="size-4" />
            </Button>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => append({ dayOfWeek: 1, startTime: "09:00", endTime: "17:00" })}
      >
        Add time window
      </Button>

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save availability"}
        </Button>
      </div>
    </form>
  );
}
