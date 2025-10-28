"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserPlus, Check, X, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { NotificationWithId } from "./notificationTypes";
import { useAcceptInvitationById } from "@/features/invitations/api/use-accept-invitation-by-id";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface InvitationNotificationProps {
  notification: NotificationWithId;
  onClick: () => void;
  isSelected: boolean;
}

const InvitationNotification: React.FC<InvitationNotificationProps> = ({
  notification,
  onClick,
  isSelected,
}) => {
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const acceptInvitation = useAcceptInvitationById();
  const router = useRouter();

  // Parse metadata to get invitation info
  let invitationData = null;
  if (notification.metadata) {
    try {
      invitationData = JSON.parse(notification.metadata);
    } catch (e) {
      console.error("Failed to parse invitation metadata:", e);
    }
  }

  const handleAccept = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!invitationData?.invitationId) {
      toast.error("Invalid invitation data");
      return;
    }

    setIsAccepting(true);
    try {
      const result = await acceptInvitation({
        invitationId: invitationData.invitationId,
      });
      
      toast.success("Successfully joined workspace!");
      
      // Redirect to the workspace
      if (result.workspaceId) {
        router.push(`/workspace/${result.workspaceId}`);
      }
    } catch (error) {
      console.error("Failed to accept invitation:", error);
      toast.error(error instanceof Error ? error.message : "Failed to accept invitation");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDecline = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeclining(true);
    
    // For now, just mark as read (you could add a decline API endpoint)
    setTimeout(() => {
      setIsDeclining(false);
      toast.success("Invitation declined");
    }, 500);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -30, scale: 0.9, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 350, damping: 30 }}
      onClick={onClick}
      className={cn(
        "flex items-start gap-3.5 p-4 rounded-xl shadow-lg cursor-pointer transition-all duration-200 group relative overflow-hidden",
        "border",
        !notification.isRead 
          ? "bg-white dark:bg-slate-800 border-green-300 dark:border-green-600/70 hover:border-green-400 dark:hover:border-green-500 ring-1 ring-green-200 dark:ring-green-700/50" 
          : "bg-slate-100/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100",
        isSelected && "ring-2 ring-green-500 dark:ring-green-400 scale-[1.015] shadow-green-200/50 dark:shadow-green-800/30"
      )}
    >
      {/* Left accent bar for unread */}
      {!notification.isRead && (
        <motion.div 
          layoutId={`unread-indicator-${notification._id}`}
          className="absolute left-0 top-0 bottom-0 w-1.5 bg-green-500 dark:bg-green-400 rounded-l-xl"
          initial={{ y: -10, opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          exit={{ y: 10, opacity: 0 }}
        />
      )}

      {/* Icon */}
      <div className={cn(
        "flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center mt-0.5 shadow-inner",
        "bg-green-100/70 dark:bg-green-500/20 border border-green-300 dark:border-green-500/40",
        !notification.isRead ? "opacity-100" : "opacity-80"
      )}>
        <UserPlus className="w-5 h-5 text-green-500 dark:text-green-400" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className={cn(
          "font-medium text-sm text-slate-700 dark:text-slate-100 mb-2", 
          !notification.isRead && "font-semibold text-green-700 dark:text-green-200"
        )}> 
          {notification.content}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-3">
          <Button
            size="sm"
            onClick={handleAccept}
            disabled={isAccepting || isDeclining}
            className="h-8 px-3 bg-green-500 hover:bg-green-600 text-white border-0"
          >
            {isAccepting ? (
              <Loader2 className="w-3 h-3 animate-spin mr-1" />
            ) : (
              <Check className="w-3 h-3 mr-1" />
            )}
            Accept
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleDecline}
            disabled={isAccepting || isDeclining}
            className="h-8 px-3 border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {isDeclining ? (
              <Loader2 className="w-3 h-3 animate-spin mr-1" />
            ) : (
              <X className="w-3 h-3 mr-1" />
            )}
            Decline
          </Button>
        </div>

        {/* Metadata info */}
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1.5">
          <span className="capitalize bg-green-500/10 text-green-600 dark:bg-green-400/20 dark:text-green-300 px-2 py-0.5 rounded-full border border-green-300 dark:border-green-500/50">
            Workspace Invitation
          </span>
          {invitationData?.workspaceName && (
            <>
              <span className="opacity-80">&middot;</span>
              <span>to {invitationData.workspaceName}</span>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default InvitationNotification; 