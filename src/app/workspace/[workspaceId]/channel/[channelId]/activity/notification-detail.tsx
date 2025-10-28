"use client";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Bell, XIcon, Star, StarOff, Loader2, 
    ExternalLinkIcon as LucideExternalLinkIcon,
    InfoIcon, EyeIcon, AlertTriangleIcon, CheckCircle,
    MousePointer, Sparkles, ArrowLeft, Calendar,
    MessageCircle, Hash, User, Search
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { NotificationWithId, typeMeta } from "./notificationTypes";
import { Id } from "@/convex/_generated/dataModel";
import React from "react";

interface NotificationDetailProps {
  selectedNotification: NotificationWithId | null;
  handleToggleStar: (id: Id<"notifications">, e: React.MouseEvent) => void;
  starLoadingId: Id<"notifications"> | null;
  setSelectedNotification: (n: NotificationWithId | null) => void;
}

const NotificationDetail: React.FC<NotificationDetailProps> = ({
  selectedNotification,
  handleToggleStar,
  starLoadingId,
  setSelectedNotification,
}) => {
  if (!selectedNotification) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-10 bg-gradient-to-br from-slate-50 to-purple-50 dark:from-slate-800 dark:to-slate-700">
        <motion.div 
          initial={{ scale: 0.7, opacity: 0, rotate: -10 }} 
          animate={{ scale: 1, opacity: 1, rotate: 0 }} 
          transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.1 }}
          className="relative"
        >
          <motion.div
            animate={{ 
              rotate: [0, 5, 0, -5, 0],
              scale: [1, 1.02, 1, 1.02, 1]
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
        >
            <Bell className="w-24 h-24 mb-6 text-purple-300 dark:text-purple-600/80" strokeWidth={1.2}/>
          </motion.div>
          <motion.div
            className="absolute -top-2 -right-2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
          >
            <MousePointer className="w-6 h-6 text-purple-400 dark:text-purple-500" />
          </motion.div>
        </motion.div>
        
        <div className="space-y-4 max-w-md">
          <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-200">
            Welcome to Activity Center
          </h3>
          <div className="space-y-2">
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Select a notification from the list to view its details here.
            </p> 
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-2 mt-6"
          >
            <Badge variant="outline" className="text-xs px-3 py-1 bg-white/50 dark:bg-slate-800/50">
              <Sparkles className="w-3 h-3 mr-1" />
              Star favorites
            </Badge>
            <Badge variant="outline" className="text-xs px-3 py-1 bg-white/50 dark:bg-slate-800/50">
              <Search className="w-3 h-3 mr-1" />
              Search & filter
            </Badge>
            <Badge variant="outline" className="text-xs px-3 py-1 bg-white/50 dark:bg-slate-800/50">
              <CheckCircle className="w-3 h-3 mr-1" />
              Mark as read
            </Badge>
          </motion.div>
        </div>
      </div>
    );
  }

  const typeInfo = typeMeta[selectedNotification.type] || typeMeta.default;
  const IconComponent = typeInfo.icon;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800 shadow-lg overflow-hidden">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 sm:p-4.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm z-10 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedNotification(null)}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg w-9 h-9 xl:hidden"
          >
            <ArrowLeft className="h-5 w-5"/>
          </Button>
        <h3 className="text-lg font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-2">
            <EyeIcon className="w-5 h-5 text-purple-500 dark:text-purple-400"/> 
          Notification Details
        </h3>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Status indicator */}
          <Badge 
            variant={selectedNotification.isRead ? "outline" : "default"} 
            className={cn(
              "text-xs px-2 py-1",
              selectedNotification.isRead 
                ? "border-green-500 text-green-600 dark:border-green-400 dark:text-green-300" 
                : "bg-purple-500 text-white dark:bg-purple-400 dark:text-slate-900"
            )}
          >
            {selectedNotification.isRead ? "Read" : "Unread"}
          </Badge>

          {/* Star toggle */}
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-9 w-9 rounded-lg transition-all duration-200",
                    selectedNotification.isStarred 
                        ? "text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 shadow-sm" 
                        : "text-slate-500 dark:text-slate-400 hover:text-amber-500 dark:hover:text-amber-400 hover:bg-amber-500/10"
                  )}
                  onClick={(e) => handleToggleStar(selectedNotification._id, e)}
                  disabled={starLoadingId === selectedNotification._id}
                >
                  {starLoadingId === selectedNotification._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Star className="h-5 w-5" fill={selectedNotification.isStarred ? "currentColor" : "none"} />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{selectedNotification.isStarred ? "Remove from favorites" : "Add to favorites"}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Close button for desktop */}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setSelectedNotification(null)} 
            className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg w-9 h-9 hidden xl:flex"
          >
            <XIcon className="h-5 w-5"/>
          </Button>
        </div>
      </motion.div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        <div className="p-5 sm:p-6 space-y-6">
          {/* Main Notification Card */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className={cn(
              "relative overflow-hidden rounded-xl shadow-lg border-l-4 p-5",
              typeInfo.color,
              "backdrop-blur-sm"
            )}
            >
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white to-transparent" />
            </div>
            
            <div className="relative flex items-start gap-4">
              <motion.div 
                className={cn(
                  "flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center shadow-lg border-2 border-white/50 dark:border-slate-700/50",
                  "bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-700/80 dark:to-slate-600/60"
                )}
                whileHover={{ scale: 1.05, rotate: 5 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              > 
                <IconComponent className={cn("w-7 h-7", typeInfo.iconColor)} />
              </motion.div>
              
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h4 className="font-bold text-lg text-slate-800 dark:text-slate-100 leading-snug">
                {selectedNotification.content}
                  </h4>
                  <span className="text-2xl" role="img" aria-label={typeInfo.name}>
                    {typeInfo.emoji}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(selectedNotification._creationTime), "EEEE, MMMM d, yyyy 'at' h:mm a")}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Action Button */}
            {selectedNotification.link && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Button 
                asChild 
                variant="default" 
                size="lg" 
                className="w-full bg-[#9b25a5] hover:from-purple-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 group"
              >
                <Link href={selectedNotification.link} target="_blank" rel="noopener noreferrer">
                  <span>View Full Details</span>
                  <LucideExternalLinkIcon className="w-4 h-4 ml-2 group-hover:scale-110 group-hover:rotate-12 transition-transform"/>
                </Link>
              </Button>
            </motion.div>
            )}

          <Separator className="my-6" />

          {/* Metadata Section */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <h5 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
              <InfoIcon className="w-4 h-4 text-slate-500" />
              Additional Information
            </h5>
            
            <div className="grid gap-4">
              {/* Type */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-600 shadow-sm">
                    <Hash className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">Type</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Notification category</p>
                  </div>
                </div>
                <Badge variant="secondary" className="capitalize font-medium">
                  {typeInfo.name}
                </Badge>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-600 shadow-sm">
                    <CheckCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">Read Status</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Whether you've viewed this</p>
                  </div>
                </div>
                <Badge 
                  variant={selectedNotification.isRead ? "outline" : "default"} 
                  className={cn(
                    "font-medium",
                    selectedNotification.isRead 
                      ? "border-green-500 text-green-600 dark:border-green-400 dark:text-green-300" 
                      : "bg-purple-500 text-white dark:bg-purple-400 dark:text-slate-900"
                  )}
                >
                  {selectedNotification.isRead ? "Read" : "Unread"}
                </Badge>
              </div>

              {/* Starred */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-600 shadow-sm">
                    <Star className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">Favorite</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Important notification</p>
                  </div>
                </div>
                <Badge 
                  variant={selectedNotification.isStarred ? "default" : "outline"}
                  className={cn(
                    "font-medium",
                    selectedNotification.isStarred && "bg-amber-500 text-white dark:bg-amber-400 dark:text-slate-900"
                  )}
                >
                  {selectedNotification.isStarred ? "Starred" : "Not starred"}
                </Badge>
              </div>
            </div>
          </motion.div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default NotificationDetail;