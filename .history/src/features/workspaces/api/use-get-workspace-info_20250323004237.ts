import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

interface useGetWorkspaceInfoProps{
    id:Id<"workspaces">;
};

export const useGetWorkSpaceInfo = ({id}:useGetWorkspaceInfoProps)=> {
    const data = useQuery(api.workspaces.getById,{id});
    const isLoading = data === undefined;

    return{data, isLoading};
};