"use client";

import { useGetChannel } from "@/features/channels/api/use-get-channel";
import { useChannelId } from "@/hooks/use-channel-id";
import { Loader, TriangleAlert } from "lucide-react";
import Header from "./header";

const ChannelIdPage = () => {
    const channelId = useChannelId();
    const { data: channel, isLoading: channelLoading } = useGetChannel({ id: channelId });

    if (channelLoading) {
        return (
            <div className="h-full flex-grow flex items-center justify-center">
                <Loader className="animate-spin size-5 text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="h-full flex-grow flex flex-col items-center justify-center gap-y-2">
            {channel ? (
                <div className="flex flex-col h-full w-full">
                    <Header title={channel.name ?? "Untitled Channel"} />
                </div>
            ) : (
                <>
                    <TriangleAlert className="size-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                        Channel Not Found! Please check the ID or try again later.
                    </span>
                </>
            )}
        </div>
    );
};

export default ChannelIdPage;
