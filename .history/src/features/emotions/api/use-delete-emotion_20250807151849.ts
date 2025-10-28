import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useDeleteEmotion = () => {
  return useMutation(api.emotions.deleteEmotion);
}; 