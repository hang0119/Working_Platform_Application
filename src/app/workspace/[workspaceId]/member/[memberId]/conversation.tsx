"use client";

import { Id } from "../../../../../../convex/_generated/dataModel";
import { useMemberId } from "@/hooks/use-member-id";
import { useGetMember } from "@/features/members/api/use-get-member";
import { useGetMessages } from "@/features/messages/api/use-get-messages";
import { Loader } from "lucide-react";
import { Header } from "./header";
import ChatInput from "./chat-input";
import { MessageList } from "@/components/message-list";
import { usePanel }from "@/hooks/use-panel";

interface ConversationProps {
  id: Id<"conversations">;
  memberId: Id<"members">;
}

export const Conversation = ({ id, memberId }: ConversationProps) => {
  const { onOpenProfile } = usePanel();

  const { data: member, isLoading: memberLoading } = useGetMember({ id: memberId });
  const { results, status, loadMore } = useGetMessages({
    conversationId: id,
  });

  const isLoadingFirstPage = status === "LoadingFirstPage";

  if (memberLoading || isLoadingFirstPage) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-red-500">Error Loading Member</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Failed to load member information
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-background">
      <Header
        memberName={member.user.name}
        memberImage={member.user.image}
        onClick={() => onOpenProfile(memberId)}
      />

      <div className="flex-1 overflow-y-auto px-4 pb-2">
        <MessageList
          data={results}
          variant="conversation"
          memberImage={member.user.image}
          memberName={member.user.name}
          loadMore={loadMore}
          isLoadingMore={status === "LoadingMore"}
          canLoadMore={status === "CanLoadMore"}
        />
      </div>
      <div className="px-4 pb-4 pt-2 border-t border-border bg-background">
        <ChatInput
          placeholder={`Message ${member.user.name}`}
          conversationId={id}
        />
      </div>
    </div>
  );
};

export default Conversation;
