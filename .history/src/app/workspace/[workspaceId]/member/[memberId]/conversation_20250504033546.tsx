import { Id } from "../../../../../../convex/_generated/dataModel";
import { useMemberId } from "@/hooks/use-member-id";
import { useCurrentMember } from "@/features/members/api/use-get-member";
import { useGetMessages } from "@/features/messages/api/use-get-messages";

interface ConversationProps {
  id: Id<"conversations">;
}

export const Conversation = ({ id }: ConversationProps) => {
  const memberId = useMemberId();

  const { data: member, isLoading: memberLoading } = useCurrentMember({ id: memberId });
  const { results, status, loadMore } = useGetMessages({ conversationId: id });

  if (memberLoading) return <div>加载中...</div>;

  return (
    <div>
      <h2>你好，{member?.userId} 的对话</h2>
      <ul>
        {results?.map((msg) => (
          <li key={msg._id}>{msg.body}</li>
        ))}
      </ul>
    </div>
  );
};
