interface ThreadProps{
    messageId:Id<"messages">;
    onClose:() => void;
};

export const Thread = ({ })