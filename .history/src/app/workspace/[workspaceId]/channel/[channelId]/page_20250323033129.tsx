"use client";

import { useGetChannel } from "@/features/channels/api/use-get-channel";
import { useChannelId } from "@/hooks/use-channel-id";

const ChannelIdPage = () => {
    const channelId = useChannelId();

    const {data: channel, isLoading: channelLoading} = useGetChannel({id:channelId});

    if(channelLoading){
        return(
            <div className="h-full flex-1 flex-items-center justify-center">

            </div>
        )
    }

    return (
        <div>
            ChannelIDPAGE
        </div>
    );
}
 
export default ChannelIdPage;