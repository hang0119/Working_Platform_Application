import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export const useGetUnreadCount = (workspaceId: Id<"workspaces">) => {
  return useQuery(api.messages.getUnreadCount, { workspaceId }, { refreshInterval: 2000 });
}; 