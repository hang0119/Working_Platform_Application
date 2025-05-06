import { Id } from "../../../"

interface ThreadProps{
    messageId:Id<"messages">;
    onClose:() => void;
};

export const Thread = ({messageId, onClose }:ThreadProps) = >{
    return(
        <div className="h-full">

        </div>
    );
};