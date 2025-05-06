import { useParentMessageId } from "@/features/messages/store/use-parent-message-id";
import { useProfileMemberId } from "@/features/members/store/use-profile-member-id";

export const usePanel = () => {
    const [parentMessageId, setParentMessageId] = useParentMessageId();
    const [profileMemberId, setProfileMemberId] = useParentMessageId();

    const onOpenMessage = (messageId:string) =>{
            setParentMessageId(messageId);
            setProfileMemberId(null)
        };

    const onOpenProfile = (memberId:string) =>{
            setParentMessageId(memberId);
            setParentMessageId(null);
        };

        const onClose = () => {
            setParentMessageId(null);
        };

        return{
            parentMessageId,
            onOpenMessage,
            onClose,
        };
};


