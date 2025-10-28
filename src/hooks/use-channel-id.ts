import { useParams } from "next/navigation";

import { Id } from "../../convex/_generated/dataModel";

export const useChannelId = () => {
    const params = useParams();
    const id = params.channelId;
    if (!id || id === "undefined") return undefined;
    return id as Id<"channels">;
};