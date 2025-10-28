import { cn } from "@/lib/utils";

export function AssigneeAvatar({ user, size = 8 }: { user?: { name?: string | null, avatarUrl?: string | null } | null; size?: number }) {
  const avatarSizeClass = `w-${size} h-${size}`;
  const initialsFontSize = `text-[${Math.max(0.5, size * 0.05)}rem]`;

  if (!user) {
    return (
      <div className={cn("inline-flex items-center justify-center rounded-full bg-[#b57ee6] border-2 border-white shadow-sm text-white italic", avatarSizeClass)} style={{ fontSize: initialsFontSize }} title="Unassigned">
        ?
      </div>
    );
  }
  const initials = user.name?.split(" ").map((s: string) => s[0]).join("").toUpperCase().slice(0, 2) || "??";
  
  return user.avatarUrl ? (
    <img src={user.avatarUrl} alt={user.name || "Assignee"} title={user.name || "Assignee"} className={cn("inline-block rounded-full object-cover border-2 border-white shadow", avatarSizeClass)} />
  ) : (
    <span title={user.name || "Assignee"} className={cn("inline-flex items-center justify-center rounded-full bg-[#8e49a8] text-white font-semibold border-2 border-white shadow tracking-tight", avatarSizeClass)} style={{ fontSize: initialsFontSize, lineHeight: 1 }}>
      {initials}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const color =
    {
      todo: "bg-gray-100 text-gray-700 border border-gray-300",
      in_progress: "bg-purple-500 text-white shadow",
      done: "bg-green-100 text-green-700 border border-green-200",
    }[status] || "bg-gray-200 text-gray-500";
  const label =
    {
      todo: "To Do",
      in_progress: "In Progress", 
      done: "Done",
    }[status] || status;
  return (
    <span
      className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold ${color}`}
    >
      {label}
    </span>
  );
}