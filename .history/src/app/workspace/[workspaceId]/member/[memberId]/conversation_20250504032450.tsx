import { Id } from "../../../../../../convex/_generated/dataModel"
import { useMemberId } from "@/hooks/use-member-id";
import { useGetMembers} from "@/features/members/api/use-get-members";
import { useGetMessages } from "@/features/messages/api/use-get-messages";

interface ConversationProps{
    id:Id<"conversations">;
};

export const Conversation = ({id}: ConversationProps) =>{

    const memberId = useMemberId();
    
    const { data:member, isLoading:memberLoading} = useGetMember({id:memberId})
    const { results, status, loadMore } = useGetMessages({})
    return(
        <div>
            Test
        </div>
    )
}