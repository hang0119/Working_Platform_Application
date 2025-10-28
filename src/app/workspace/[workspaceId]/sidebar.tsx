"use client";

import { usePathname, useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import {
  Home,
  MessagesSquare,
  CalendarDays,
  Bell,
  Settings,
} from "lucide-react";

import { WorkspaceSwitcher } from "./workspace-switcher";
import { SidebarButton } from "./sidebar-button";
import { UserButton } from "@/features/auth/components/user-button";

import { useNotifications } from "@/features/notifications/api/use-notifications";
import { useCurrentUserId } from "@/features/auth/hooks/use-current-user-id";
import { Id } from "@/convex/_generated/dataModel";

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();

  const workspaceId = params?.workspaceId as string | undefined;
  const channelId = params?.channelId as string | undefined;

  const userId = useCurrentUserId();
  const { data: notifications } = useNotifications(userId ? (userId as Id<"users">) : undefined);
  const unreadCount = notifications?.filter(n => !n.isRead).length ?? 0;

  const basePath = workspaceId && channelId ? `/workspace/${workspaceId}/channel/${channelId}` : null;

  const homePath = workspaceId ? `/workspace/${workspaceId}` : null;
  const dmsPath = basePath ? `${basePath}/dms` : null;
  const eventsPath = basePath ? `${basePath}/events` : null;
  const activityPath = basePath ? `${basePath}/activity` : null;
  const settingsPath = workspaceId ? `/workspace/${workspaceId}/settings` : "/settings";

  return (
    <aside className="w-[100px] h-full bg-gradient-to-b from-[#481349] via-[#401141] to-[#360e37] flex flex-col items-center py-5 px-2.5 shadow-2xl border-r border-white/10">
      <WorkspaceSwitcher />

      <div className="my-5 w-14 border-b-[3px] border-white/20 rounded-full" />

      <nav className="flex flex-col items-center gap-y-2.5 flex-grow w-full mt-1">
        {homePath && (
          <SidebarButton
            icon={Home}
            label="Overview"
            isActive={
              pathname === homePath ||
              (
                pathname.startsWith(`/workspace/${workspaceId}/channel/${channelId}`) &&
                !pathname.includes("/dms") &&
                !pathname.includes("/events") &&
                !pathname.includes("/activity") &&
                !pathname.includes("/pet")
              )
            }
            onClick={() => router.push(homePath)}
          />
        )}

        <SidebarButton
          icon={MessagesSquare}
          label="DMs"
          isActive={dmsPath ? pathname.startsWith(dmsPath) : false}
          onClick={() => dmsPath && router.push(dmsPath)}
        />

        <SidebarButton
          icon={CalendarDays}
          label="Events"
          isActive={eventsPath ? pathname.startsWith(eventsPath) : false}
          onClick={() => eventsPath && router.push(eventsPath)}
        />

        <SidebarButton
          icon={Bell}
          label="Activity"
          isActive={activityPath ? pathname.startsWith(activityPath) : false}
          onClick={() => activityPath && router.push(activityPath)}
        >
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.div
                key={unreadCount}
                initial={{ scale: 0.3, opacity: 0, y: 8 }}
                animate={{
                  scale: 1,
                  opacity: 1,
                  y: 0,
                  transition: {
                    type: "spring",
                    stiffness: 550,
                    damping: 18,
                    delay: 0.2,
                  },
                }}
                exit={{
                  scale: 0.3,
                  opacity: 0,
                  y: 8,
                  transition: { duration: 0.2, ease: "easeIn" },
                }}
                className="absolute top-1 right-[5px] min-w-[20px] h-[20px] px-1.5 bg-red-500 text-white text-[10px] font-bold shadow-lg border-2 border-white flex items-center justify-center rounded-full transform translate-x-1/4 -translate-y-1/4"
              >
                {unreadCount > 99 ? "99+" : unreadCount > 9 ? "9+" : unreadCount}
              </motion.div>
            )}
          </AnimatePresence>
        </SidebarButton>
      </nav>

      <div className="mt-auto flex flex-col items-center gap-y-2.5 pb-2.5 w-full">
        <SidebarButton
          icon={Settings}
          label="Settings"
          isActive={pathname.startsWith(settingsPath)}
          onClick={() => router.push(settingsPath)}
        />

        <div className="my-3 w-14 border-b-[3px] border-white/15 rounded-full" />

        <UserButton />
      </div>
    </aside>
  );
};
