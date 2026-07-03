"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { updatePlatformSetting } from "@/actions/admin.actions";
import { PLATFORM_SETTING_KEYS } from "@/lib/constants";

export function PlatformSettingsForm({
  settings,
}: {
  settings: { key: string; value: string }[];
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState<string | null>(null);

  const get = (key: string) => settings.find((s) => s.key === key)?.value ?? "";

  const [studentPrice, setStudentPrice] = useState(get(PLATFORM_SETTING_KEYS.studentSubscriptionPriceKobo));
  const [teacherPrice, setTeacherPrice] = useState(get(PLATFORM_SETTING_KEYS.teacherSubscriptionPriceKobo));
  const [periodDays, setPeriodDays] = useState(get(PLATFORM_SETTING_KEYS.subscriptionPeriodDays));
  const [platformName, setPlatformName] = useState(get(PLATFORM_SETTING_KEYS.platformName));

  async function save(key: string, value: string) {
    setSubmitting(key);
    const result = await updatePlatformSetting(key, value);
    setSubmitting(null);

    if (!result.success) {
      toast.error(result.error.message);
      return;
    }

    toast.success("Setting saved.");
    router.refresh();
  }

  return (
    <div className="max-w-md space-y-6">
      <div className="flex items-end gap-2">
        <Field label="Student subscription price (kobo)" htmlFor="studentPrice">
          <Input id="studentPrice" value={studentPrice} onChange={(e) => setStudentPrice(e.target.value)} />
        </Field>
        <Button
          disabled={submitting === PLATFORM_SETTING_KEYS.studentSubscriptionPriceKobo}
          onClick={() => save(PLATFORM_SETTING_KEYS.studentSubscriptionPriceKobo, studentPrice)}
        >
          Save
        </Button>
      </div>

      <div className="flex items-end gap-2">
        <Field label="Teacher subscription price (kobo)" htmlFor="teacherPrice">
          <Input id="teacherPrice" value={teacherPrice} onChange={(e) => setTeacherPrice(e.target.value)} />
        </Field>
        <Button
          disabled={submitting === PLATFORM_SETTING_KEYS.teacherSubscriptionPriceKobo}
          onClick={() => save(PLATFORM_SETTING_KEYS.teacherSubscriptionPriceKobo, teacherPrice)}
        >
          Save
        </Button>
      </div>

      <div className="flex items-end gap-2">
        <Field label="Subscription period (days)" htmlFor="periodDays">
          <Input id="periodDays" value={periodDays} onChange={(e) => setPeriodDays(e.target.value)} />
        </Field>
        <Button
          disabled={submitting === PLATFORM_SETTING_KEYS.subscriptionPeriodDays}
          onClick={() => save(PLATFORM_SETTING_KEYS.subscriptionPeriodDays, periodDays)}
        >
          Save
        </Button>
      </div>

      <div className="flex items-end gap-2">
        <Field label="Platform name" htmlFor="platformName">
          <Input id="platformName" value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
        </Field>
        <Button
          disabled={submitting === PLATFORM_SETTING_KEYS.platformName}
          onClick={() => save(PLATFORM_SETTING_KEYS.platformName, platformName)}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
