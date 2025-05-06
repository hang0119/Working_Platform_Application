import { usePaginatedQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useGert}

const BATCH_SIZE = 20;

interface UseGetMessageProps{
    channelId?:Id<"channels">;
    conversationId?:Id<"conversations">;
    parentMessageId?:Id<"messages">;
};

export type GetMessagesReturnType = typeof api.messages.get._returnType["page"];

export const useGetMessages = ({

}:UseGetMessagesProps) =>{

}