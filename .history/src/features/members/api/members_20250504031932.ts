import { useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"
import { Id } from "../../../../convex/_generated/dataModel";

interface useGetMemberProps{
    id:Id<"members">;
};

export const useGetMembers = ({id}:useGetMemberProps) =>{
    const data = useQuery(api.members.getById, {workspaceId});
    const isLoading = data === undefined;

    return { data, isLoading};
};

