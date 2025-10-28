"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AssigneeAvatar } from "@/components/task/task-components"; 
import { Id, Doc } from "@/convex/_generated/dataModel"; 
import { useState, useEffect } from "react"; 
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { motion } from "framer-motion"; 
import { MessageSquarePlusIcon, Users2Icon, Loader } from "lucide-react"; 
import { cn } from "@/lib/utils"; 

interface MemberWithUser extends Doc<"members"> {
  user?: {
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null; 
  } | null;
}

export default function DmsPage() {
  const params = useParams();
  const workspaceId = params?.workspaceId as Id<"workspaces">;
  const channelId = params?.channelId as Id<"channels">; 
  
  const router = useRouter();
  const { mutate, isPending: isCreatingConversation } = useCreateOrGetConversation();
  const [error, setError] = useState<string | null>(null);

  const membersData = useQuery(
    api.members.get,
    workspaceId ? { workspaceId: workspaceId } : "skip"
  );
  const members = (membersData as MemberWithUser[] | undefined) ?? [];

  const handleAvatarClick = (memberId: Id<"members">) => {
    if (!workspaceId || !channelId) {
        setError("Workspace or Channel information is missing.");
        return;
    }
    mutate(
      { workspaceId: workspaceId, memberId },
      {
        onSuccess: (conversationId) => {
          if (conversationId) {
            router.push(`/workspace/${workspaceId}/channel/${channelId}/dms/${conversationId}`);
          } else {
            setError("Could not retrieve conversation ID.");
          }
        },
        onError: (err) => {
            setError("Could not create or get conversation.");
            console.error("DM conversation error:", err);
        }
      }
    );
  };

  if (membersData === undefined) { 
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-900 text-center h-full">
          <Loader className="size-8 animate-spin text-black/100" />              
          <p className="text-slate-500 dark:text-slate-400">Loading members...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center p-4 sm:p-6 md:p-8 bg-slate-50 dark:bg-slate-900 text-center h-full overflow-y-auto messages-scrollbar">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="my-8 max-w-md w-full" 
      >
        <MessageSquarePlusIcon className="w-16 h-16 sm:w-20 sm:h-20 text-purple-400 dark:text-purple-500 mx-auto mb-5" />
        <h2 className="text-xl sm:text-2xl font-semibold text-slate-700 dark:text-slate-200">
          Start a New Conversation
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400">
          Select a workspace member below to begin a direct message.
        </p>
      </motion.div>

      {members.length > 0 ? (
        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5 max-w-3xl w-full mb-8" // 增加 mb-8 给底部留白
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5, staggerChildren: 0.05 }}
        >
          {members.map((member, index) => (
            <motion.button
              key={member._id}
              onClick={() => handleAvatarClick(member._id as Id<"members">)}
              disabled={isCreatingConversation}
              className={cn(
                "flex flex-col items-center p-3 sm:p-4 rounded-xl bg-white dark:bg-slate-800 shadow-md hover:shadow-lg dark:hover:bg-slate-700/70 hover:bg-purple-50",
                "transition-all duration-200 transform focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900",
                "disabled:opacity-60 disabled:cursor-not-allowed"
              )}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05, type: "spring", stiffness: 150, damping: 15 }}
              whileHover={{ scale: 1.05, y: -5, boxShadow: "0px 10px 20px rgba(0,0,0,0.1)" }}
              whileTap={{ scale: 0.95 }}
            >
              <AssigneeAvatar user={member.user} size={16} /> 
              <span className="mt-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 truncate w-full max-w-[80px] sm:max-w-[100px]">
                {member.user?.name || member.user?.email || `User ${member._id.slice(0, 6)}`}
              </span>
            </motion.button>
          ))}
        </motion.div>
      ) : (
        <div className="text-center text-slate-500 dark:text-slate-400 p-8 rounded-lg bg-white dark:bg-slate-800 shadow-sm mt-8">
          <Users2Icon className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-600"/>
          <p className="font-medium">No other members available.</p>
          <p className="text-xs mt-1">Looks like it's just you here for now!</p>
        </div>
      )}

      {error && (
        <motion.div 
            className="mt-6 p-3 bg-red-100 dark:bg-red-800/40 text-red-600 dark:text-red-300 rounded-lg text-sm shadow-md font-medium"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
        >
            {error}
        </motion.div>
      )}
    </div>
  );
}