import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useChannelId } from "@/hooks/use-channel-id";
import { HashIcon, Loader } from "lucide-react";
import { SidebarItem } from "./sidebar-item";
import { Id } from "convex/_generated/dataModel"; // Correct import path for Id

interface ChannelListProps {
    workspaceId: string;
}

export const ChannelList = ({ workspaceId }: ChannelListProps) => {
    const channelId = useChannelId();
    const { data: channels, isLoading } = useGetChannels({ workspaceId: workspaceId as Id<"workspaces"> });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-2">
                <Loader className="size-4 animate-spin text-white/70" />
            </div>
        );
    }

    if (!channels || channels.length === 0) {
        return <p className="text-xs text-white/70 px-2 py-1">No channels found or failed to load.</p>;
    }

    return (
        <>
            {channels.map((item) => (
                <SidebarItem
                    key={item._id}
                    icon={HashIcon}
                    label={item.name}
                    id={item._id}
                    variant={channelId === item._id ? "active" : "default"}
                />
            ))}
        </>
    );
};