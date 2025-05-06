import { Doc , Id} from "convex/_generated/dataModel";

interface ThreadProps{
    messageId:Id<"messages">;
    onClose:() => void;
};

export const Thread = ({messagesId, onClose }:ThreadProps) = >{
    return(
        <div className="h-full">

        </div>
    );
};