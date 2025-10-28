"use client";

import { Id } from "@/convex/_generated/dataModel";
import { useState, useEffect, useMemo } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Loader, Sparkles, Heart } from "lucide-react";
import { useCurrentUserId } from "@/features/auth/hooks/use-current-user-id";
import { useNotifications } from "@/features/notifications/api/use-notifications";
import { groupNotificationsByDate, NotificationWithId } from "./notificationTypes";
import NotificationDetail from "@/app/workspace/[workspaceId]/channel/[channelId]/activity/notification-detail";
import NotificationList from "@/app/workspace/[workspaceId]/channel/[channelId]/activity/notification-list";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

const loadingMessages = [
  "Loading your notifications...",
  "Gathering activity updates...",
  "Preparing your feed...",
  "Almost ready..."
];

export default function ActivityPage() {
  const userId = useCurrentUserId();
  
  const [refreshKey, setRefreshKey] = useState(0); 
  const [starLoadingId, setStarLoadingId] = useState<Id<"notifications"> | null>(null);
  const [hasLoadedInitial, setHasLoadedInitial] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);

  const { data: rawNotifications, isLoading: isLoadingNotifications } = useNotifications(userId as Id<"users">, refreshKey); 
  
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNotification, setSelectedNotification] = useState<NotificationWithId | null>(null);
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  // Convex mutations
  const markRead = useMutation(api.notifications.markRead);
  const markAllRead = useMutation(api.notifications.markAllRead);
  const toggleStar = useMutation(api.notifications.toggleStar);

  // Rotate loading messages
  useEffect(() => {
    if (isLoadingNotifications && !hasLoadedInitial) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % loadingMessages.length);
      }, 1500);
      return () => clearInterval(interval);
    }
  }, [isLoadingNotifications, hasLoadedInitial]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'r':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setRefreshKey(prev => prev + 1);
            toast.success("Notifications refreshed!");
          }
          break;
        case 'a':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleMarkAllRead();
          }
          break;
        case 's':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setShowStarredOnly(!showStarredOnly);
          }
          break;
        case 'f':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
            searchInput?.focus();
          }
          break;
        case 'escape':
          setSearchQuery("");
          setFilter("all");
          setSelectedNotification(null);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showStarredOnly]);

  useEffect(() => {
    if (selectedNotification && rawNotifications) {
      const updatedNotification = rawNotifications.find(n => n._id === selectedNotification._id);
      if (updatedNotification) {
        setSelectedNotification(updatedNotification as NotificationWithId);
      } else {
        setSelectedNotification(null);
      }
    }
  }, [rawNotifications, selectedNotification?._id]);

  useEffect(() => {
    if (rawNotifications && !isLoadingNotifications) {
      setHasLoadedInitial(true);
    }
  }, [rawNotifications, isLoadingNotifications]);

  const notifications = useMemo(() => {
    return (rawNotifications || []).sort((a,b) => b._creationTime - a._creationTime);
  }, [rawNotifications]);

  const filteredNotifications = useMemo(() => {
    let filtered = notifications;
    if (filter !== "all") {
      filtered = filtered.filter(n => n.type === filter);
    }
    if (searchQuery) {
      filtered = filtered.filter(n => 
        n.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (showStarredOnly) {
      filtered = filtered.filter(n => n.isStarred);
    }
    return filtered;
  }, [notifications, filter, searchQuery, showStarredOnly]);

  const groupedNotifications = useMemo(() => {
    return groupNotificationsByDate(filteredNotifications);
  }, [filteredNotifications]);

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.isRead).length;
  }, [notifications]);

  const handleNotificationClick = async (notification: NotificationWithId) => {
    setSelectedNotification(notification);
    if (!notification.isRead) {
      try {
        await markRead({ id: notification._id });
        setRefreshKey(prev => prev + 1);
        toast.success("Marked as read");
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
        toast.error("Failed to mark as read");
      }
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    
    setIsMarkingAllRead(true);
    try {
      await markAllRead();
      setRefreshKey(prev => prev + 1);
      toast.success(`Marked ${unreadCount} notifications as read`, {
        icon: <Heart className="w-4 h-4 text-pink-500" />
      });
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      toast.error("Failed to mark all as read");
    } finally {
      setIsMarkingAllRead(false);
    }
  };

  const handleToggleStar = async (id: Id<"notifications">, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setStarLoadingId(id);
    try {
      await toggleStar({ id });
      setRefreshKey(prev => prev + 1);
      const notification = notifications.find(n => n._id === id);
      if (notification) {
        toast.success(
          notification.isStarred ? "Removed from favorites" : "Added to favorites",
          { icon: <Sparkles className="w-4 h-4 text-amber-500" /> }
        );
      }
    } catch (error) {
      console.error("Failed to toggle star:", error);
      toast.error("Failed to update favorite");
    } finally {
      setStarLoadingId(null);
    }
  };

 if (!hasLoadedInitial && isLoadingNotifications) {
    return (
      <div className="flex items-center justify-center min-h-screen w-full">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-12 h-12 animate-spin text-black" />
          <span className="text-base text-slate-500 mt-2">{loadingMessages[loadingMessageIndex]}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 overflow-hidden">
      <ResizablePanelGroup direction="horizontal" className="flex-1 h-0 min-h-0 z-10 relative">
        <ResizablePanel 
          defaultSize={35} 
          minSize={40} 
          maxSize={60} 
          className="flex flex-col h-full min-h-0 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg border-r dark:border-slate-700/50"
        >
          <NotificationList
            groupedNotifications={groupedNotifications}
            filter={filter}
            setFilter={setFilter}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            showStarredOnly={showStarredOnly}
            setShowStarredOnly={setShowStarredOnly}
            handleNotificationClick={handleNotificationClick}
            handleToggleStar={handleToggleStar}
            starLoadingId={starLoadingId}
            selectedNotification={selectedNotification}
            handleMarkAllRead={handleMarkAllRead}
            isMarkingAllRead={isMarkingAllRead}
            unreadCount={unreadCount}
            totalCount={notifications.length}
          />
        </ResizablePanel>

        <ResizableHandle withHandle />

        <ResizablePanel 
          defaultSize={65} 
          minSize={30} 
          className="flex flex-col h-full min-h-0 bg-white dark:bg-slate-800 shadow-inner"
          >
          <NotificationDetail
            selectedNotification={selectedNotification}
            handleToggleStar={handleToggleStar}
            starLoadingId={starLoadingId}
            setSelectedNotification={setSelectedNotification}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}