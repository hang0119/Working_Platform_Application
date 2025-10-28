import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export const useNotifications = (userId: Id<"users"> | undefined, refreshKey = 0) => {
  const shouldFetch = !!userId;
  const data = useQuery(
    api.notifications.getMyNotifications,
    shouldFetch ? { userId } : "skip"
  );
  const isLoading = data === undefined;
  return { data, isLoading };
};

export const useMarkNotificationRead = () => {
  return useMutation(api.notifications.markRead);
};

export const useDeleteNotification = () => {
  return useMutation(api.notifications.deleteNotification);
}; 