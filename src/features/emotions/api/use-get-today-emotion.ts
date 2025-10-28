import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useGetTodayEmotion = (userId: string, channelId: string, date: string) => {
  return useQuery(api.emotions.getToday, { userId, channelId, date });
}; 