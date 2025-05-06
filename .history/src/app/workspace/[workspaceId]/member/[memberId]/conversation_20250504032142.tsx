import { Id } from "../../../../../../convex/_generated/dataModel"
import { useMemberId } from "@/hooks/use-member-id";

interface ConversationProps{
    id:Id<"conversations">;
};

export const Conversation = ({id}: ConversationProps) =>{

    const memberId = useMemberId();
    
    const { } = useGetMember({id:memberId})
    return(
        <div>
            Test
        </div>
    )
}