import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { AlertTriangle, Loader, MessageSquareText, SendHorizonal } from "lucide-react"; // Removed HashIcon, UserItem
import { WorkspaceHeader } from "./workspace-header";
import { SidebarItem } from "./sidebar-item";
// Removed useGetChannels, useGetMembers imports
import { WorkspaceSection } from "./workspace-section";
import { useCreateChannelModal } from "@/features/channels/store/use-create-channel-modal";
// Removed useChannelId, useMemberId imports (used within child components now)
import { ChannelList } from "./channel-list"; // Import new component
import { DirectMessageList } from "./direct-message-list"; // Import new component
import { Id } from "convex/_generated/dataModel"; // Import Id for casting

export const WorkspaceSidebar = () => {
    // Removed memberId and channelId hooks
    const workspaceId = useWorkspaceId();

    const [, setOpen] = useCreateChannelModal(); // Removed unused _open

    if (!workspaceId) {
        return (
            <div className="flex flex-col bg-sidebar-bg h-full items-center justify-center">
                <AlertTriangle className="size-6 text-red-400"/>
                <p className="text-red-500">
                    Workspace ID not found! Please try refreshing the page.
                </p>
            </div>
        );
    }
 
    
    // Cast workspaceId for hooks
    const workspaceIdAsId = workspaceId as Id<"workspaces">;
    const { data: member, isLoading: memberLoading } = useCurrentMember({ workspaceId: workspaceIdAsId });
    const { data: workspace, isLoading: workspaceLoading } = useGetWorkSpace({ id: workspaceIdAsId });
    // Removed useGetChannels and useGetMembers hooks

    if (workspaceLoading || memberLoading) {
        return (
            <div className="flex flex-col bg-sidebar-bg h-full items-center justify-center">
                <Loader className="size-6 animate-spin text-white"/>
                <p className="text-white mt-2">
                    Loading workspace details...
                </p>
            </div>
        );
    }

    if (!workspace || !member) {
        return (
            <div className="flex flex-col gap-y-2 bg-sidebar-bg h-full items-center justify-center">
                <AlertTriangle className="size-6 text-red-400"/>
                <p className="text-red-400">
                    Workspace not found!
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col bg-sidebar-bg h-full">
            <WorkspaceHeader workspace={workspace} isAdmin={member?.role === "admin"} />
            <div className="flex flex-col px-2 mt-3">
                <SidebarItem
                    label="Threads"
                    icon={MessageSquareText}
                    id="threads"
                />
                <SidebarItem
                    label="Drafts & Sent"
                    icon={SendHorizonal}
                    id="drafts"
                />
                </div>
                <WorkspaceSection
                    label="Channels"
                    hint="New Channel"
                    onNew={member.role==="admin" ? () => setOpen(true) : undefined}
                >
                    {/* Use the new ChannelList component */}
                    <ChannelList workspaceId={workspaceId} />
                </WorkspaceSection>
                <WorkspaceSection
                    label="Direct Messages"
                    hint="New Direct Message"
                    onNew={() => { /* TODO: Implement direct message creation */ }}
                >
                    {/* Use the new DirectMessageList component */}
                    <DirectMessageList workspaceId={workspaceId} />
            </WorkspaceSection>
        </div>
    );
};
