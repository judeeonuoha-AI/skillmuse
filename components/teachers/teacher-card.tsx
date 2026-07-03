import Link from "next/link";
import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatKobo } from "@/utils/format";
import type { Database } from "@/types/database.types";

type TeacherListing = Database["public"]["Views"]["public_teacher_listings"]["Row"];

export function TeacherCard({ teacher }: { teacher: TeacherListing }) {
  return (
    <Link href={`/teachers/${teacher.teacher_id}`}>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardContent className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-semibold">{teacher.full_name}</h3>
            {teacher.average_rating ? (
              <span className="flex items-center gap-1 text-sm font-medium text-foreground">
                <Star className="size-4 fill-accent text-accent" />
                {teacher.average_rating.toFixed(1)}
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {teacher.category_names.slice(0, 3).map((name) => (
              <Badge key={name} variant="secondary">
                {name}
              </Badge>
            ))}
          </div>

          {teacher.bio ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">{teacher.bio}</p>
          ) : null}

          <div className="flex items-center justify-between pt-2 text-sm">
            <span className="font-semibold text-primary">{formatKobo(teacher.hourly_rate_kobo)}/hr</span>
            <span className="text-muted-foreground">
              {teacher.completed_sessions_count} session{teacher.completed_sessions_count === 1 ? "" : "s"}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
