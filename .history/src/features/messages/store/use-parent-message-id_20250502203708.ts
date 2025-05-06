// src/features/messages/store/use-parent-message-id.ts
import { useQueryState } from "nuqs";

export const useParentMessageId = () => {
  return useQueryState<string | null>("parentMessageId", {
    history: "push",
    shallow: false,
    throttleMs: 0,
    clearOnDefault: true,
    defaultValue: null,
  });
};
