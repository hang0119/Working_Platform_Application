import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

interface useGetWorkspaceProps{
    id:Id<"w"
}

export const useGetWorkSpace = () => {
    const data = useQuery(api.workspaces.get);
    const isLoading = data === undefined;

    return{data, isLoading};
}