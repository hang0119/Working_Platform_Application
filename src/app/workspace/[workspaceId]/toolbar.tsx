// src/components/toolbar.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion"; // Import framer-motion

import { Button } from "@/components/ui/button";
import { HelpCenter } from "@/components/help/help-center";
import { 
    Search, 
    Hash, 
    User, 
    Loader2, 
    HelpCircle,
    // Zap, // Not used in the final tutorial points, but can be kept if needed elsewhere
    // Keyboard, // Not used
    // MessageSquareText, // Not used
    // Settings2, // Not used
    Calendar,
    MessageSquare, // Used for a tutorial point
    ListTodo,
    Trophy,
    UserCircle2,
    Shield,
    Rocket,      // For Dialog Title
    CheckCircle // For "Got it!" button
} from "lucide-react";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useGetChannels } from "@/features/channels/api/use-get-channels";
import { useGetMembers } from "@/features/members/api/use-get-members";

import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

export const Toolbar = () => {
  const workspaceId = useWorkspaceId();
  const router = useRouter();

  const { data: workspace } = useGetWorkSpace({ id: workspaceId });
  const { data: channels, isLoading: channelsLoading } = useGetChannels({ workspaceId });
  const { data: members, isLoading: membersLoading } = useGetMembers({ workspaceId });

  const [searchOpen, setSearchOpen] = useState(false);
  const [isHelpCenterVisible, setIsHelpCenterVisible] = useState(false);

  const onChannelClick = (channelId: string) => {
    setSearchOpen(false);
    router.push(`/workspace/${workspaceId}/channel/${channelId}`);
  };

  const onMemberClick = (memberId: string) => {
    setSearchOpen(false);
    router.push(`/workspace/${workspaceId}/member/${memberId}`);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        if (searchOpen) setSearchOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  return (
    <>
      <nav className="bg-[#481349] flex items-center justify-between h-10 p-1.5 print:hidden">
        {/* Spacer for left side */}
        <div className="flex-1"></div>
        
        {/* Centered search box */}
        <div className="min-w-[280px] max-[642px]:grow-[2] shrink">
          <Button
            onClick={() => setSearchOpen(true)}
            size="sm"
            className="bg-accent/25 hover:bg-accent/30 w-full justify-start h-7 text-white"
            aria-label={`Search in ${workspace?.name || 'workspace'}`}
          >
            <Search className="size-4 mr-2" />
            <span className="text-xs">
              Search {workspace?.name}
            </span>
          </Button>

          <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
            <CommandInput placeholder="Type a command or search..." />
            <CommandList>
              {(channelsLoading || membersLoading) && (
                <div className="p-4 flex items-center justify-center">
                  <Loader2 className="animate-spin text-muted-foreground size-4" />
                </div>
              )}
              <CommandEmpty>
                {(!channelsLoading && !membersLoading && !channels?.length && !members?.length)
                  ? "No channels or members found to search."
                  : "No matching results."}
              </CommandEmpty>
              {!!channels?.length && (
                <CommandGroup heading="Channels">
                  {channels.map((channel) => (
                    <CommandItem key={channel._id} onSelect={() => onChannelClick(channel._id)} value={`channel-${channel.name}-${channel._id}`}>
                      <Hash className="mr-2 size-4 text-muted-foreground" />
                      {channel.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {!!members?.length && (
                <>
                  <CommandSeparator />
                  <CommandGroup heading="Members">
                    {members.map((member) => (
                      <CommandItem key={member._id} onSelect={() => onMemberClick(member._id)} value={`member-${member.user?.name || member._id}-${member._id}`}> {/* Added fallback for member.user.name */}
                        <User className="mr-2 size-4 text-muted-foreground" />
                        {member.user?.name || `User ${member._id.substring(0,6)}`} {/* Added fallback for member.user.name */}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </CommandDialog>
        </div>

        {/* Right side with help center button */}
        <div className="flex-1 flex justify-end">
          <Button 
            variant="transparent" 
            size="iconSm" 
            onClick={() => setIsHelpCenterVisible(true)}
            aria-label="Open help center"
          >
            <HelpCircle className="size-5 text-white" />
          </Button>
        </div>
      </nav>
      
      {/* Help Center Modal */}
      <HelpCenter
        isOpen={isHelpCenterVisible}
        onClose={() => setIsHelpCenterVisible(false)}
      />
    </>
  );
};