import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useWorkspaceId } from "@/hooks/use-workspace-id"

export const WorkspaceSidebar = () =>{

    const workspaceId = useWorkspaceId();
    const {} = useCurrentMember();
    const {} = useGet
    return(
        <div>
            Workspace sidebar
        </div>
    )
}