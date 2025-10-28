import { useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"
import { Id } from "../../../../convex/_generated/dataModel";

interface useGetMemberProps{
    id?: Id<"members"> | null;
};

export const useGetMember = ({id}:useGetMemberProps) =>{
    const data = useQuery(api.members.getById, id ? {id} : "skip");
    const isLoading = data === undefined;

    return { data, isLoading};
};

