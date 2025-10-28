import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useGetStatsForChannel = (channelId: string, date: string) => {
  return useQuery(api.emotions.getStatsForChannel, { channelId, date });
}; 