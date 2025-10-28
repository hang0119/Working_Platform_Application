import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useCurrentUserId } from "@/features/auth/hooks/use-current-user-id";

interface useGetWorkspaceProps{
    id:Id<"workspaces">;
};

export const useGetWorkSpace = ({id}:useGetWorkspaceProps)=> {
    const userId = useCurrentUserId();
    const shouldFetch = !!id && !!userId;
    const data = useQuery(api.workspaces.getById, shouldFetch ? {id} : "skip");
    const isLoading = data === undefined;

    return{data, isLoading};
};