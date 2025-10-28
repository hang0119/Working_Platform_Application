import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useAddReaction = () => {
  return useMutation(api.emotions.addReaction);
}; 