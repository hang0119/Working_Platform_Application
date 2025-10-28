import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useEmotionCheckin = () => {
  return useMutation(api.emotions.checkIn);
}; 