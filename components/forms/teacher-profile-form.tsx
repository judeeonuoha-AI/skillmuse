"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Field } from "@/components/forms/field";
import { updateTeacherProfile } from "@/actions/profile.actions";
import {
  teacherProfileFormSchema,
  splitCommaList,
  type TeacherProfileFormInput,
} from "@/utils/validation/profile.schema";
import type { Database } from "@/types/database.types";

type Category = Database["public"]["Tables"]["categories"]["Row"];
type TeacherProfile = Database["public"]["Tables"]["teacher_profiles"]["Row"];

export function TeacherProfileForm({
  categories,
  existingProfile,
  existingCategoryIds,
}: {
  categories: Category[];
  existingProfile: TeacherProfile | null;
  existingCategoryIds: number[];
}) {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<TeacherProfileFormInput>({
    resolver: zodResolver(teacherProfileFormSchema),
    defaultValues: {
      bio: existingProfile?.bio ?? "",
      categoryIds: existingCategoryIds,
      skills: existingProfile?.skills?.join(", ") ?? "",
      yearsExperience: existingProfile?.years_experience ?? 0,
      portfolioUrl: existingProfile?.portfolio_url ?? "",
      linkedinUrl: existingProfile?.linkedin_url ?? "",
      behanceUrl: existingProfile?.behance_url ?? "",
      dribbbleUrl: existingProfile?.dribbble_url ?? "",
      languages: existingProfile?.languages?.join(", ") ?? "",
      hourlyRateNaira: existingProfile?.hourly_rate_kobo ? existingProfile.hourly_rate_kobo / 100 : undefined,
    } as unknown as TeacherProfileFormInput,
  });

  async function onSubmit(values: TeacherProfileFormInput) {
    setSubmitting(true);
    const result = await updateTeacherProfile({
      ...values,
      skills: splitCommaList(values.skills),
      languages: splitCommaList(values.languages),
    });
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Profile saved.");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      <Field label="Professional bio" htmlFor="bio" error={errors.bio?.message}>
        <Textarea id="bio" rows={6} {...register("bio")} placeholder="Tell students about your experience and teaching style..." />
      </Field>

      <div className="space-y-1.5">
        <Label>Creative categories</Label>
        <Controller
          control={control}
          name="categoryIds"
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {categories.map((category) => {
                const checked = field.value?.includes(category.id);
                return (
                  <Label
                    key={category.id}
                    htmlFor={`category-${category.id}`}
                    className="flex cursor-pointer items-center gap-2 rounded-md border border-border p-2 text-sm"
                  >
                    <Checkbox
                      id={`category-${category.id}`}
                      checked={checked}
                      onCheckedChange={(value) => {
                        const current = field.value ?? [];
                        field.onChange(
                          value ? [...current, category.id] : current.filter((id) => id !== category.id),
                        );
                      }}
                    />
                    {category.name}
                  </Label>
                );
              })}
            </div>
          )}
        />
        {errors.categoryIds ? (
          <p className="text-sm text-destructive">{errors.categoryIds.message}</p>
        ) : null}
      </div>

      <Field label="Skills (comma-separated)" htmlFor="skills" error={errors.skills?.message}>
        <Input id="skills" {...register("skills")} placeholder="Logo design, Brand strategy, Figma" />
      </Field>

      <Field
        label="Years of experience"
        htmlFor="yearsExperience"
        error={errors.yearsExperience?.message}
      >
        <Input
          id="yearsExperience"
          type="number"
          min={0}
          {...register("yearsExperience", { valueAsNumber: true })}
        />
      </Field>

      <Field
        label="Hourly rate (NGN)"
        htmlFor="hourlyRateNaira"
        error={errors.hourlyRateNaira?.message}
      >
        <Input
          id="hourlyRateNaira"
          type="number"
          min={0}
          step="500"
          {...register("hourlyRateNaira", { valueAsNumber: true })}
        />
      </Field>

      <Field
        label="Languages spoken (comma-separated)"
        htmlFor="languages"
        error={errors.languages?.message}
      >
        <Input id="languages" {...register("languages")} placeholder="English, Yoruba" />
      </Field>

      <Field label="Portfolio website" htmlFor="portfolioUrl" error={errors.portfolioUrl?.message}>
        <Input id="portfolioUrl" {...register("portfolioUrl")} placeholder="https://..." />
      </Field>

      <Field label="LinkedIn" htmlFor="linkedinUrl" error={errors.linkedinUrl?.message}>
        <Input id="linkedinUrl" {...register("linkedinUrl")} placeholder="https://linkedin.com/in/..." />
      </Field>

      <Field label="Behance" htmlFor="behanceUrl" error={errors.behanceUrl?.message}>
        <Input id="behanceUrl" {...register("behanceUrl")} placeholder="https://behance.net/..." />
      </Field>

      <Field label="Dribbble" htmlFor="dribbbleUrl" error={errors.dribbbleUrl?.message}>
        <Input id="dribbbleUrl" {...register("dribbbleUrl")} placeholder="https://dribbble.com/..." />
      </Field>

      <Button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : "Save profile"}
      </Button>
    </form>
  );
}
