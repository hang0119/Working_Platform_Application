import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

export const useGetConversation = ({ id }: { id: Id<"conversations"> }) => {
  const data = useQuery(api.conversations.getById, { id });
  const isLoading = data === undefined;
  return { data, isLoading };
}; 