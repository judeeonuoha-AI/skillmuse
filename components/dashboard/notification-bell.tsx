"use client";

import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { markAllNotificationsRead, markNotificationRead } from "@/actions/notification.actions";
import dayjs from "@/lib/dayjs";
import type { Database } from "@/types/database.types";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export function NotificationBell({ notifications, unreadCount }: { notifications: Notification[]; unreadCount: number }) {
  const router = useRouter();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative" />
        }
      >
        <Bell className="size-5" />
        {unreadCount > 0 ? (
          <Badge className="absolute -right-1 -top-1 h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
            {unreadCount}
          </Badge>
        ) : null}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border p-3">
          <p className="font-medium">Notifications</p>
          {unreadCount > 0 ? (
            <button
              className="text-xs text-primary hover:underline"
              onClick={async () => {
                await markAllNotificationsRead();
                router.refresh();
              }}
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                onClick={async () => {
                  if (!n.read_at) {
                    await markNotificationRead(n.id);
                    router.refresh();
                  }
                }}
                className={`block w-full border-b border-border p-3 text-left text-sm hover:bg-muted ${
                  n.read_at ? "" : "bg-primary/5"
                }`}
              >
                <p className="font-medium">{n.title}</p>
                {n.body ? <p className="text-muted-foreground">{n.body}</p> : null}
                <p className="mt-1 text-xs text-muted-foreground">{dayjs(n.created_at).format("MMM D, h:mm A")}</p>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
