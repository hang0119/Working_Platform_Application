import { Id } from "../../../../../../convex/_generated/dataModel"

interface ConversationProps{
    id:Id<"conversations">;
};

export const Conversation = ({id}: ConversationProps) =>{

    const memberId = useMemberId();
    <useMe
    return(
        <div>
            Test
        </div>
    )
}