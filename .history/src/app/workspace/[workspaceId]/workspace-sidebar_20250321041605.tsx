import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { AlertTriangle, Loader, MessageSquareText } from "lucide-react";
import { WorkspaceHeader } from "./workspace-header";
import { SidebarItem } from "./sidebar-item";

// 加载状态组件
const LoadingState = () => (
    <div className="flex flex-col bg-purple-700 h-full items-center justify-center">
        <Loader className="size-5 animate-spin text-white"/>
    </div>
);

// 错误状态组件
const ErrorState = ({ message }: { message: string }) => (
    <div className="flex flex-col gap-y-2 bg-purple-700 h-full items-center justify-center">
        <AlertTriangle className="size-5 text-white animate-pulse"/>
        <p className="text-white">{message}</p>
    </div>
);

export const WorkspaceSidebar = () => {
    const workspaceId = useWorkspaceId();
    const { data: member, isLoading: memberLoading } = useCurrentMember({ workspaceId });
    const { data: workspace, isLoading: workspaceLoading } = useGetWorkSpace({ id: workspaceId });

    if (workspaceLoading || memberLoading) return <LoadingState />;
    if (!workspace || !member) return <ErrorState message="Workspace not Found!" />;

    return (
        <div className="flex flex-col bg-purple-700 h-full">
            <WorkspaceHeader 
                workspace={workspace} 
                isAdmin={member.role?.toLowerCase() === "admin"} 
            />
            <div className="flex flex-col px-2 mt-3">
                <SidebarItem
                    label="Threads"
                    icon={MessageSquareText}
                    id="threads"
                />
            </div>
        </div>
    );
};
