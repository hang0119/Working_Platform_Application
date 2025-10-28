import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useGetTodayChannelEmotions = (channelId: string, date: string) => {
  return useQuery(api.emotions.getTodayForChannel, { channelId, date });
}; 