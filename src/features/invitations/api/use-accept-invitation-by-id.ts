import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export const useAcceptInvitationById = () => {
  return useMutation(api.invitations.acceptInvitationById);
}; 