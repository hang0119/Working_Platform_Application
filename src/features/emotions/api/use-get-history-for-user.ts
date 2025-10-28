import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useGetHistoryForUser = (userId: string, limit?: number) => {
  return useQuery(api.emotions.getHistoryForUser, { userId, limit });
}; 