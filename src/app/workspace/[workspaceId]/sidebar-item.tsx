import { Button } from "@/components/ui/button";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useChannelId } from "@/hooks/use-channel-id";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { LucideIcon } from "lucide-react";
import { IconType } from "react-icons/lib";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const sidebarItemVariants = cva(
  "group flex items-center gap-2 w-full justify-start text-sm px-3 py-1.5 rounded-md transition-all",
  {
    variants: {
      variant: {
        default: "text-[#f9edffcc] hover:bg-[#5e2c5f]/40 hover:text-white",
        active: "text-[#481349] bg-white hover:bg-white font-semibold",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface SidebarItemProps {
  label: string;
  id: string;
  icon: LucideIcon | IconType;
  variant?: VariantProps<typeof sidebarItemVariants>["variant"];
}

export const SidebarItem = ({
  label,
  id,
  icon: Icon,
  variant = "default",
}: SidebarItemProps) => {
  const workspaceId = useWorkspaceId();
  const channelId = useChannelId();

  // Get channels for fallback when channelId is undefined
  const { data: channels } = useQuery(
    api.channels.get,
    workspaceId ? { workspaceId: workspaceId as Id<"workspaces"> } : "skip"
  );

  // Generate the appropriate URL based on the item type
  const getUrl = () => {
    if (id === "threads" || id === "drafts") {
      // For threads and drafts, we need a channel context
      // Use current channelId if available, otherwise use the first available channel
      let targetChannelId = channelId;
      
      if (!targetChannelId && channels && channels.length > 0) {
        targetChannelId = channels[0]._id;
      }
      
      if (!targetChannelId) {
        // Fallback to workspace overview if no channels available
        return `/workspace/${workspaceId}`;
      }

      if (id === "threads") {
        return `/workspace/${workspaceId}/channel/${targetChannelId}/threads`;
      } else if (id === "drafts") {
        return `/workspace/${workspaceId}/channel/${targetChannelId}/drafts`;
      }
    }
    
    // Default to channel routing for actual channels
    return `/workspace/${workspaceId}/channel/${id}`;
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(sidebarItemVariants({ variant }))}
      asChild
    >
      <a href={getUrl()} className="flex items-center w-full">
        {variant === "active" && (
          <span className="w-1 h-5 bg-[#8e49a8] rounded-r-sm mr-2" />
        )}
        <Icon
          className={cn(
            "size-4 shrink-0",
            variant === "active" ? "text-[#481349]" : "text-white/70 group-hover:text-white"
          )}
        />
        <span className="ml-2 truncate">{label}</span>
      </a>
    </Button>
  );
};
