"use client";

import { useChannelId } from "@/hooks/use-channel-id";

const ChannelIdPage = () => {
    const channelId = useChannelId();
    const {} = useGet
    return (
        <div>
            ChannelIDPAGE
        </div>
    );
}
 
export default ChannelIdPage;