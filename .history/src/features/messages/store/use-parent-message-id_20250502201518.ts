import { useQueryState } from "nuqs";

const [parentMessageId, setParentMessageId]

export const useParentMessageId = () => {
    return useQueryState("parentMessageId");
}