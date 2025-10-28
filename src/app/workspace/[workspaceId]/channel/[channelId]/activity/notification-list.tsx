"use client";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Bell, Filter, Search, Star, Loader2, 
    ExternalLinkIcon as LucideExternalLinkIcon, 
    Check, Keyboard, 
    Coffee, Clock, Trash2
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { NotificationWithId } from "./notificationTypes";
import { Id } from "@/convex/_generated/dataModel";
import React, { useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { typeOptions } from "./notificationTypes";
import InvitationNotification from "./invitation-notification";
import { useDeleteNotification } from "@/features/notifications/api/use-notifications";

interface NotificationListProps {
  groupedNotifications: Record<string, NotificationWithId[]>;
  filter: string;
  setFilter: (v: string) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  showStarredOnly: boolean;
  setShowStarredOnly: (v: boolean) => void;
  handleNotificationClick: (n: NotificationWithId) => void;
  handleToggleStar: (id: Id<"notifications">, e: React.MouseEvent) => void;
  starLoadingId: Id<"notifications"> | null;
  selectedNotification: NotificationWithId | null;
  handleMarkAllRead: () => Promise<void>;
  isMarkingAllRead?: boolean;
  unreadCount: number;
  totalCount: number;
}

const NotificationList: React.FC<NotificationListProps> = ({
  groupedNotifications,
  filter,
  setFilter,
  searchQuery,
  setSearchQuery,
  showStarredOnly,
  setShowStarredOnly,
  handleNotificationClick,
  handleToggleStar,
  starLoadingId,
  selectedNotification,
  handleMarkAllRead,
  isMarkingAllRead,
  unreadCount,
  totalCount,
}) => {
  const deleteNotification = useDeleteNotification();
  const [deletedIds, setDeletedIds] = useState<Id<"notifications">[]>([]);

  const displayedNotificationGroups = Object.entries(groupedNotifications).filter(([, notifications]) => notifications.length > 0);
  const totalVisibleNotifications = displayedNotificationGroups.reduce((acc, [, items]) => acc + items.length, 0);

  const EmptyState = ({ type }: { type: 'search' | 'filter' | 'starred' | 'empty' }) => {
    const configs = {
      search: {
        icon: Search,
        title: "No matching notifications",
        description: "Try adjusting your search terms or clear the search to see all notifications.",
        actionText: "Clear search",
        actionFn: () => setSearchQuery("")
      },
      filter: {
        icon: Filter,
        title: "No notifications of this type",
        description: "Try selecting a different filter or view all notifications.",
        actionText: "Show all",
        actionFn: () => setFilter("all")
      },
      starred: {
        icon: Star,
        title: "No starred notifications",
        description: "Star important notifications to find them easily later.",
        actionText: "Show all",
        actionFn: () => setShowStarredOnly(false)
      },
      empty: {
        icon: Coffee,
        title: "You're all caught up!",
        description: "No new notifications. Take a well-deserved break!",
        actionText: null,
        actionFn: null
      }
    };

    const config = configs[type];
    const IconComponent = config.icon;

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="text-center py-12 px-6 flex flex-col items-center gap-6 rounded-xl bg-gradient-to-br from-white to-purple-50 dark:from-slate-800 dark:to-slate-700 shadow-sm border border-purple-100 dark:border-slate-600 mt-4"
      >
        <motion.div
          initial={{ scale: 0.5, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", delay: 0.1, duration: 0.6 }}
          className="p-4 rounded-full bg-purple-100 dark:bg-purple-800/30"
        >
          <IconComponent className="w-12 h-12 text-purple-500 dark:text-purple-400" strokeWidth={1.5} />
        </motion.div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-200">
            {config.title}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
            {config.description}
          </p>
        </div>

        {config.actionText && config.actionFn && (
          <Button 
            variant="outline" 
            onClick={config.actionFn}
            className="mt-2 border-purple-300 text-purple-600 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-800/30"
          >
            {config.actionText}
          </Button>
        )}
      </motion.div>
    );
  };

  const getEmptyStateType = () => {
    if (searchQuery) return 'search';
    if (filter !== 'all') return 'filter';
    if (showStarredOnly) return 'starred';
    return 'empty';
  };

  const handleDelete = async (id: Id<"notifications">, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification({ id });
      setDeletedIds(prev => [...prev, id]);
    } catch {
      // 你可以在这里加 toast
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900/80">
      <div className="p-3 border-b border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold flex items-center gap-2.5 text-purple-600 dark:text-purple-400">
            <motion.div whileHover={{ rotate: [0, -10, 10, -10, 0], transition: { duration: 0.5 } }}>
              <Bell className="w-6 h-6" />
            </motion.div>
            Activity Feed
          </h2>
            
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Badge variant="default" className="bg-purple-500 text-white text-xs px-2 py-1">
                  {unreadCount} unread
                </Badge>
              )}
              <Badge variant="outline" className="text-xs px-2 py-1 text-slate-500 border-slate-300">
                {totalCount} total
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-1.5">

            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowStarredOnly(!showStarredOnly)}
                    className={cn(
                      "h-9 w-9 rounded-lg text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-500/10",
                      showStarredOnly && "bg-amber-500/10 text-amber-500 dark:text-amber-400"
                    )}
                  >
                    <Star className="h-4 w-4" fill={showStarredOnly ? "currentColor" : "none"} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>{showStarredOnly ? "Show All (Ctrl+S)" : "Show Starred Only (Ctrl+S)"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            {/* Mark all read button */}
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
                    disabled={isMarkingAllRead || unreadCount === 0}
              className="h-9 text-xs sm:text-sm border-purple-300 dark:border-purple-700 text-purple-600 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-800/60 whitespace-nowrap"
            >
                    {isMarkingAllRead ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin"/>
                    ) : (
                      <Check className="w-3.5 h-3.5 mr-1" />
                    )}
                    Mark all read
            </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Mark all as read (Ctrl+A)</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>


        {/* Keyboard shortcuts panel */}
        <AnimatePresence>
          {/* showKeyboardShortcuts 未使用，直接移除 */}
          {/* <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600"
          >
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-2">
              <Keyboard className="w-4 h-4" />
              Keyboard Shortcuts
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Refresh</span>
                  <code className="bg-slate-200 dark:bg-slate-600 px-1 rounded">Ctrl+R</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Mark all read</span>
                  <code className="bg-slate-200 dark:bg-slate-600 px-1 rounded">Ctrl+A</code>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Focus search</span>
                  <code className="bg-slate-200 dark:bg-slate-600 px-1 rounded">Ctrl+F</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Clear filters</span>
                  <code className="bg-slate-200 dark:bg-slate-600 px-1 rounded">Esc</code>
                </div>
              </div>
            </div>
          </motion.div> */}
        </AnimatePresence>
      </div>
      <div className="w-full flex justify-center my-4">
        <div className="flex items-center gap-1 max-w-[400px] w-full">
          <div className="relative flex-1 min-w-[120px]">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              type="search"
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-2 h-8 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-l-md rounded-r-none shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-4 w-4 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 text-xs flex items-center justify-center"
                aria-label="Clear search"
              >✕</button>
            )}
          </div>
          <div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="h-8 w-[110px] text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 border-l-0 rounded-r-md rounded-l-none shadow-sm flex items-center">
                <Filter className="w-4 h-4 mr-1 text-slate-500" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

{/* Compact Active Filters */}
{(searchQuery || filter !== 'all' || showStarredOnly) && (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    className="mt-2 flex items-center gap-1 flex-wrap text-xs"
  >
    <span className="text-slate-500 dark:text-slate-400">Filters:</span>
    {searchQuery && (
      <Badge variant="secondary" className="px-2 py-0.5 rounded text-[10px]">
        Search: "{searchQuery}"
      </Badge>
    )}
    {filter !== 'all' && (
      <Badge variant="secondary" className="px-2 py-0.5 rounded text-[10px]">
        Type: {typeOptions.find(opt => opt.value === filter)?.label}
      </Badge>
    )}
    {showStarredOnly && (
      <Badge variant="secondary" className="px-2 py-0.5 rounded text-[10px]">
        Starred
      </Badge>
    )}
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        setSearchQuery("");
        setFilter("all");
        setShowStarredOnly(false);
      }}
      className="h-6 px-2 text-xs text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
    >
      Clear
    </Button>
  </motion.div>
)}


      {/* Notification List Area */}
      <ScrollArea className="flex-1 h-[calc(100vh-8.5rem)]">
        <div className="p-3 sm:p-4 space-y-4">
          {totalVisibleNotifications === 0 ? (
            <EmptyState type={getEmptyStateType()} />
          ) : (
            Object.entries(groupedNotifications).map(([group, notificationsInGroup]) => {
              if (notificationsInGroup.length === 0) return null;
              const groupTitle = {
                today: "Today", yesterday: "Yesterday",
                thisWeek: "This Week", thisMonth: "This Month",
                older: "Older"
              }[group] || group;
              
              return (
                <div key={group} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider px-1 pt-2 flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                    {groupTitle}
                  </h3>
                    <Badge variant="outline" className="text-xs px-2 py-0.5 text-slate-400 border-slate-300">
                      {notificationsInGroup.length}
                    </Badge>
                  </div>
                  <AnimatePresence>
                    {notificationsInGroup.filter(n => !deletedIds.includes(n._id)).map((n, idx) => {
                      if (n.type === "workspace_invitation") {
                        return (
                          <InvitationNotification
                            key={n._id}
                            notification={n}
                            onClick={() => handleNotificationClick(n)}
                            isSelected={selectedNotification?._id === n._id}
                          />
                        );
                      }

                      return (
                        <motion.div
                          key={n._id}
                          layout
                          initial={{ opacity: 0, y: 30, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -30, scale: 0.9, transition: {duration: 0.25} }}
                          transition={{ type: "spring", stiffness: 350, damping: 30, delay: idx * 0.03 }}
                          onClick={() => handleNotificationClick(n)}
                          className={cn(
                            "flex items-start gap-3.5 p-3.5 rounded-xl shadow-lg cursor-pointer transition-all duration-200 group relative overflow-hidden",
                            "border",
                            !n.isRead 
                                ? "bg-white dark:bg-slate-800 border-purple-300 dark:border-purple-600/70 hover:border-purple-400 dark:hover:border-purple-500 ring-1 ring-purple-200 dark:ring-purple-700/50" 
                                : "bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100",
                             selectedNotification?._id === n._id && "ring-2 ring-purple-500 dark:ring-purple-400 scale-[1.015] shadow-purple-200/50 dark:shadow-purple-800/30"
                          )}
                        >
                          {!n.isRead && (
                            <motion.div 
                                layoutId={`unread-indicator-${n._id}`}
                                className="absolute left-0 top-0 bottom-0 w-1.5 bg-purple-500 dark:bg-purple-400 rounded-l-xl"
                                initial={{y: -10, opacity: 0}} animate={{y:0, opacity:1}} exit={{y:10, opacity:0}}
                            />
                          )}
                          <div className={cn(
                              "flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center mt-0.5 shadow-inner", 
                              !n.isRead ? "opacity-100" : "opacity-80"
                            )}
                          >
                            <Bell className="w-5 h-5 text-purple-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={cn(
                                "font-medium text-sm text-slate-700 dark:text-slate-100 truncate", 
                                !n.isRead && "font-semibold text-purple-700 dark:text-purple-200"
                            )}> 
                              {n.link ? (
                                <Link href={n.link} className="hover:underline hover:text-purple-500 dark:hover:text-purple-300 transition-colors" onClick={(e) => {e.stopPropagation();}}>
                                  {n.content} <LucideExternalLinkIcon className="inline w-3 h-3 ml-0.5 opacity-70 group-hover:opacity-100"/>
                                </Link>
                              ) : (
                                n.content
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                              <Badge variant={n.isRead ? "outline" : "default"} className={cn(!n.isRead && "bg-purple-500/10 text-purple-600 dark:bg-purple-400/20 dark:text-purple-300 border-purple-300 dark:border-purple-500/50")}>
                                 {n.isRead ? "Read" : "Unread"}
                              </Badge>
                              <span className="opacity-80">&middot;</span>
                              <span className="capitalize">{n.type.replace(/_/g, ' ')}</span>
                              <span className="opacity-80">&middot;</span>
                              <span>{n._creationTime && typeof n._creationTime === 'number' ? formatDistanceToNowStrict(new Date(n._creationTime), { addSuffix: true }) : ''}</span>
                            </div>
                          </div>
                          <div className="absolute right-2 top-2 flex flex-col gap-1 items-end z-10">
                            <TooltipProvider delayDuration={300}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                 <Button
                                    variant="ghost"
                                    size="icon"
                                    className={cn(
                                      "h-7 w-7 p-1 rounded-full mb-1",
                                      n.isStarred
                                        ? "text-amber-500 dark:text-amber-400 hover:bg-amber-500/10"
                                        : "text-slate-400 dark:text-slate-500 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-500/10"
                                    )}
                                    onClick={(e) => handleToggleStar(n._id, e)}
                                    disabled={starLoadingId === n._id}
                                  >
                                    {starLoadingId === n._id ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <Star
                                        className="h-4 w-4" // 去掉ml，居中
                                        fill={n.isStarred ? "currentColor" : "none"}
                                      />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="left">
                                  <p>{n.isStarred ? "Remove from favorites" : "Add to favorites"}</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <button
                              onClick={(e) => handleDelete(n._id, e)}
                              className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-800 mt-1"
                              title="Delete notification"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              );
            })
          )}
          </div>
        </ScrollArea>
    </div>
  );
};

export default NotificationList;