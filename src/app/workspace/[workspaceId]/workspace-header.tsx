"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Doc } from "../../../../convex/_generated/dataModel";
import { Id } from "../../../../convex/_generated/dataModel";
import { ChevronDown, ListFilter, SquarePen } from "lucide-react";
import { Hint } from "@/components/hint";
import PreferencesModal from "./preferences-modal";
import { EnhancedInviteModal } from "@/components/invitations/enhanced-invite-modal";
import { FilterConversationModal, ConversationFilters } from "@/components/modals/filter-conversation-modal";
import { NewMessageModal } from "@/components/modals/new-message-modal";
import { toast } from "sonner";

interface WorkspaceHeaderProps {
  workspace: Doc<"workspaces">;
  isAdmin: boolean;
}

export const WorkspaceHeader = ({
  workspace,
  isAdmin,
}: WorkspaceHeaderProps) => {
  const params = useParams();
  const workspaceId = params?.workspaceId as string;
  const channelId = params?.channelId as string;

  const [menuOpen, setMenuOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<ConversationFilters | null>(null);

  const handleInviteClick = () => {
    setMenuOpen(false);
    setInviteOpen(true);
  };

  const handlePreferencesClick = () => {
    setMenuOpen(false);
    setPreferencesOpen(true);
  };

  const handleFilterClick = () => {
    setFilterModalOpen(true);
  };

  const handleFiltersApplied = (filters: ConversationFilters) => {
    setActiveFilters(filters);
    // TODO: Apply filters to the current conversation view
    // This would typically involve updating the message list with filtered results
    console.log("Filters applied:", filters);
  };

  const handleNewMessageClick = () => {
    setNewMessageOpen(true);
  };

  const getActiveFiltersCount = () => {
    if (!activeFilters) return 0;
    let count = 0;
    if (activeFilters.searchTerm) count++;
    if (activeFilters.selectedChannels?.length) count++;
    if (activeFilters.selectedUsers?.length) count++;
    if (activeFilters.dateRange) count++;
    if (activeFilters.messageType !== "all") count++;
    if (activeFilters.hasAttachments) count++;
    if (activeFilters.hasReactions) count++;
    if (activeFilters.isUnread) count++;
    if (activeFilters.sortBy !== "newest") count++;
    return count;
  };

  return (
    <>
      <EnhancedInviteModal
        open={inviteOpen}
        setOpen={setInviteOpen}
        workspaceId={workspace._id}
        workspaceName={workspace.name}
      />
      <PreferencesModal
        open={preferencesOpen}
        setOpen={setPreferencesOpen}
        initialValue={workspace.name}
      />
      <FilterConversationModal
        open={filterModalOpen}
        onOpenChange={setFilterModalOpen}
        workspaceId={workspace._id}
        onFiltersApplied={handleFiltersApplied}
      />
      <NewMessageModal
        open={newMessageOpen}
        onOpenChange={setNewMessageOpen}
        workspaceId={workspaceId as Id<"workspaces">}
        channelId={channelId as Id<"channels">}
      />

      <div className="flex items-center justify-between px-4 h-[49px] gap-0.5">
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="transparent"
              className="font-semibold text-lg p-1.5 flex items-center"
              size="sm"
            >
              <span className="truncate">{workspace.name}</span>
              <ChevronDown className="size-4 ml-1 shrink-0" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="bottom" align="start" className="w-64">
            <DropdownMenuItem className="cursor-pointer capitalize">
              <div className="size-9 mr-2 flex items-center justify-center overflow-hidden rounded-md bg-[#616061] text-white font-semibold text-xl">
                {workspace.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col items-start">
                <p className="font-semibold">{workspace.name}</p>
                <p className="text-xs text-muted-foreground">
                  Active Workspace
                </p>
              </div>
            </DropdownMenuItem>

            {isAdmin && (
              <>
                <DropdownMenuSeparator />

                <DropdownMenuItem onSelect={handleInviteClick} className="py-2">
                  Invite People to {workspace.name}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onSelect={handlePreferencesClick}
                  className="py-2"
                >
                  Preferences
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center gap-2">
          <Hint label="Filter conversation" side="bottom">
            <Button 
              variant="transparent" 
              size="iconSm"
              onClick={handleFilterClick}
              className="relative"
            >
              <ListFilter className="size-4" />
              {getActiveFiltersCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-purple-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getActiveFiltersCount()}
                </span>
              )}
            </Button>
          </Hint>
          <Hint label="New Message" side="bottom">
            <Button 
              variant="transparent" 
              size="iconSm"
              onClick={handleNewMessageClick}
            >
              <SquarePen className="size-4" />
            </Button>
          </Hint>
        </div>
      </div>
    </>
  );
};
