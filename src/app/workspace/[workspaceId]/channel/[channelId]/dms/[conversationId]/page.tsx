"use client";
import { useParams } from "next/navigation";
import { useGetConversation } from "@/features/conversations/api/use-get-conversation";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { Conversation } from "../../../../member/[memberId]/conversation";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";
import { useGetUnreadCount } from "@/features/messages/api/use-get-unread-count";
import { Loader2 } from "lucide-react";

export default function DmConversationPage() {
  const { conversationId, workspaceId } = useParams();
  const { data: conversation, isLoading: isConversationLoading } = useGetConversation({ id: conversationId as Id<"conversations"> });
  const { data: currentMember, isLoading: isMemberLoading } = useCurrentMember({ workspaceId: workspaceId as Id<"workspaces"> });
  const markAsRead = useMutation(api.messages.markAsRead);
  const clearAllUnread = useMutation(api.messages.clearAllUnreadForMe);
  const unreadCountResult = useGetUnreadCount(workspaceId as Id<"workspaces">) || {};

  // 自动标记为已读
  useEffect(() => {
    if (conversationId && currentMember) {
      markAsRead({ conversationId: conversationId as Id<"conversations">, memberId: currentMember._id })
        .then(() => {
          if (typeof unreadCountResult.refetch === 'function') (unreadCountResult.refetch as () => void)();
        });
    }
  }, [conversationId, currentMember, markAsRead, unreadCountResult]);

  useEffect(() => {
    if (workspaceId && currentMember) {
      clearAllUnread({ workspaceId: workspaceId as Id<"workspaces">, memberId: currentMember._id })
        .then(() => {
          if (typeof unreadCountResult.refetch === 'function') (unreadCountResult.refetch as () => void)();
        });
    }
  }, [workspaceId, currentMember, clearAllUnread, unreadCountResult]);

  if (isConversationLoading || isMemberLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!conversation || !currentMember) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-500">Error Loading Conversation</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Failed to load conversation
          </p>
        </div>
      </div>
    );
  }

  // 推断对方 memberId
  const otherMemberId =
    conversation.memberOneId === currentMember._id
      ? conversation.memberTwoId
      : conversation.memberOneId;

  if (!otherMemberId) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-500">Error Loading Member</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Could not determine the other member in this conversation
          </p>
        </div>
      </div>
    );
  }

  return (
    <Conversation 
      id={conversationId as Id<"conversations">} 
      memberId={otherMemberId} 
    />
  );
} 