import { ClipboardList, Ghost, Smile, Calendar as CalendarIconLucide, PartyPopper, Bell, UserPlus } from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { isToday, isYesterday, isThisWeek, isThisMonth } from "date-fns";

export const typeMeta: Record<string, {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  iconColor: string;
  emoji: string;
}> = {
  task_status: { name: "Task Status", icon: ClipboardList, color: "bg-sky-100/70 dark:bg-sky-500/20 border-sky-300 dark:border-sky-500/40", iconColor: "text-sky-500 dark:text-sky-400", emoji: "📝" },
  anonymous_post: { name: "Anonymous Post", icon: Ghost, color: "bg-purple-100/70 dark:bg-purple-500/20 border-purple-300 dark:border-purple-500/40", iconColor: "text-purple-500 dark:text-purple-400", emoji: "👻" },
  reaction: { name: "Reaction", icon: Smile, color: "bg-pink-100/70 dark:bg-pink-500/20 border-pink-300 dark:border-pink-500/40", iconColor: "text-pink-500 dark:text-pink-400", emoji: "💬" },
  event: { name: "Event Update", icon: CalendarIconLucide, color: "bg-emerald-100/70 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-500/40", iconColor: "text-emerald-500 dark:text-emerald-400", emoji: "📅" },
  task: { name: "Task Assigned", icon: PartyPopper, color: "bg-amber-100/70 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40", iconColor: "text-amber-500 dark:text-amber-400", emoji: "🎉" },
  workspace_invitation: { name: "Workspace Invitation", icon: UserPlus, color: "bg-green-100/70 dark:bg-green-500/20 border-green-300 dark:border-green-500/40", iconColor: "text-green-500 dark:text-green-400", emoji: "✉️" },
  default: { name: "Notification", icon: Bell, color: "bg-slate-100/70 dark:bg-slate-700/30 border-slate-300 dark:border-slate-600", iconColor: "text-slate-500 dark:text-slate-400", emoji: "🔔" },
};

export const typeOptions = [
  { value: "all", label: "All Notifications" },
  { value: "task_status", label: "Task Status" },
  { value: "anonymous_post", label: "Anonymous Posts" },
  { value: "reaction", label: "Reactions" },
  { value: "event", label: "Events" },
  { value: "task", label: "Task Assignments" },
  { value: "workspace_invitation", label: "Workspace Invitations" },
];

export type NotificationWithId = Doc<"notifications"> & { 
  _id: Id<"notifications">;
  isStarred?: boolean;
};

export const groupNotificationsByDate = (notifications: NotificationWithId[]) => {
  const groups: { [key: string]: NotificationWithId[] } = {
    today: [],
    yesterday: [],
    thisWeek: [],
    thisMonth: [],
    older: []
  };

  notifications.forEach(notification => {
    const date = new Date(notification._creationTime);
    if (isToday(date)) {
      groups.today.push(notification);
    } else if (isYesterday(date)) {
      groups.yesterday.push(notification);
    } else if (isThisWeek(date)) {
      groups.thisWeek.push(notification);
    } else if (isThisMonth(date)) {
      groups.thisMonth.push(notification);
    } else {
      groups.older.push(notification);
    }
  });

  return groups;
}; 