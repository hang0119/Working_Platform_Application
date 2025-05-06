import { useQuery } from "convex/react"
import { api } from "../../../../convex/_generated/api"

interface useCurrentMemberProps{
    workspaceId:Id<"workspaces">;
};

export const useCurrentMember = () =>{
    const data = useQuery(api.members.current)
}