import { useParentMessageId} from "@/features/messages/store/use-parent-message-id";


export const usePanel = () => {
    const [parentMessageId, setParentMessageId] = useParentMessageId();

    const onOpenMessage = (messageId:string) =>{

        setParentMessag = (messageId:string) => {
            setParentMessageId(messageId);
        }
    }

}

