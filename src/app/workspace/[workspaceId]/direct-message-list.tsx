import { useGetMembers } from "@/features/members/api/use-get-members";
import { useMemberId } from "@/hooks/use-member-id";
import { Loader, AlertTriangle } from "lucide-react";
import { UserItem } from "./user-item";
import { Id } from "convex/_generated/dataModel"; // Import Id type

interface DirectMessageListProps {
    workspaceId: string;
}

export const DirectMessageList = ({ workspaceId }: DirectMessageListProps) => {
    const memberId = useMemberId();
    // Cast workspaceId to Id<"workspaces">
    const { data: members, isLoading } = useGetMembers({ workspaceId: workspaceId as Id<"workspaces"> });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-2">
                <Loader className="size-4 animate-spin text-white/70" />
            </div>
        );
    }

    // Rely on !members check for error/empty state
    if (!members || members.length === 0) {
        return <p className="text-xs text-white/70 px-2 py-1">No members found or failed to load.</p>;
    }

    return (
        <>
            {members.map((item) => (
                <UserItem
                    key={item._id}
                    id={item._id}
                    label={item.user.name}
                    image={item.user.image}
                    variant={item._id === memberId ? "active" : "default"}
                />
            ))}
        </>
    );
};