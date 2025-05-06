import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

interface useGetWorkspaceProps{
    id:Id<"workspaces">;
};

export const useGetWorkSpace = ({id}:useGetWorkspaceProps)=> {
    const data = useQuery(api.workspaces.getById,{});
    const isLoading = data === undefined;

    return{data, isLoading};
}