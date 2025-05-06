import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useWorkspaceId } from "@/hooks/use-workspace-id"

export const WorkspaceSidebar = () =>{

    const workspaceId = useWorkspaceId();

    const {data: member, isLoading: memberLoading } = useCurrentMember({workspaceId});
    const {data: workspace, isLoading: work} = useGetWorkSpace({id: workspaceId});

    return(
        <div>
            Workspace sidebar
        </div>
    )
}