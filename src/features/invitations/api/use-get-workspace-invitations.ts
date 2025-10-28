import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface UseGetWorkspaceInvitationsProps {
  workspaceId: Id<"workspaces">;
  status?: "pending" | "accepted" | "rejected" | "expired" | "cancelled";
}

export const useGetWorkspaceInvitations = ({ 
  workspaceId, 
  status 
}: UseGetWorkspaceInvitationsProps) => {
  const data = useQuery(
    api.invitations.getWorkspaceInvitations,
    { workspaceId, status }
  );

  const isLoading = data === undefined;

  return {
    data,
    isLoading,
  };
}; 