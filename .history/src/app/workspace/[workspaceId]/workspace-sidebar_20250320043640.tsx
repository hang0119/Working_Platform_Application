import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useWorkspaceId } from "@/hooks/use-workspace-id"

export const WorkspaceSidebar = () =>{

    const workspaceId = useWorkspaceId();

    const {} = useCurrentMember({workspaceId});
    const {} = useGetWorkSpace({id:});

    return(
        <div>
            Workspace sidebar
        </div>
    )
}