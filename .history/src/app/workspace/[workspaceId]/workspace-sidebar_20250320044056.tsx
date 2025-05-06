import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useWorkspaceId } from "@/hooks/use-workspace-id"
import { Loader } from "lucide-react";

export const WorkspaceSidebar = () =>{

    const workspaceId = useWorkspaceId();

    const {data: member, isLoading: memberLoading } = useCurrentMember({workspaceId});
    const {data: workspace, isLoading: workspaceLoading} = useGetWorkSpace({id: workspaceId});
    
    if(workspaceLoading || memberLoading){
        return(
            <div className="flex flex-col bg-[#5e2c5f] h-full items-center justify-center">
                <Loader className="size-5 animate-spin text-white"/>
            </div>
        );
    }

    if(!workspaceLoading || memberLoading){
        return(
            <div className="flex flex-col bg-[#5e2c5f] h-full items-center justify-center">
                <Loader className="size-5 animate-spin text-white"/>
            </div>
        );
    }

    return(
        <div>
            Workspace sidebar
        </div>
    )
}