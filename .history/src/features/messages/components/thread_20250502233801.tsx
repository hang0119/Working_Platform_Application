import { Id } from "../../../../convex/_generated"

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