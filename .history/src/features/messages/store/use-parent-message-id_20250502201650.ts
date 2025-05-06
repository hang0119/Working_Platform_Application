import { useQueryState } from "nuqs";
import {}


export const useParentMessageId = () => {
    return useQueryState("parentMessageId");
}