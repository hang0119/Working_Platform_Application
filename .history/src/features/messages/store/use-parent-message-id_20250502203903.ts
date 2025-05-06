import { useQueryState } from "nuqs";

const [parentMessageId, setParent]

export const useParentMessageId = () => {
  return useQueryState("parentMessageId");
};
