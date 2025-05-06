import { useQueryState } from "nuqs";

const [parentMessageId]

export const useParentMessageId = () => {
  return useQueryState("parentMessageId");
};
