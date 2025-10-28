"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { AssigneeAvatar } from "@/components/task/task-components"; 
import { Id, Doc } from "@/convex/_generated/dataModel"; 
import { useGetUnreadCount } from "@/features/messages/api/use-get-unread-count";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { PlusIcon, StarIcon, SearchIcon, MessageSquareTextIcon, UsersIcon, GripVerticalIcon } from "lucide-react"; 
import { Input } from "@/components/ui/input"; 
import { Button } from "@/components/ui/button"; 
import { cn } from "@/lib/utils";
import { toast } from "sonner"; 

interface MemberWithUser extends Doc<"members"> {
  user?: { 
    name?: string | null; 
    email?: string | null; 
    avatarUrl?: string | null; 
  } | null;
}

export default function DmsSidebar() {
  const { workspaceId, channelId, conversationId } = useParams();
  const router = useRouter();
  const { mutate, isPending: isCreatingConversation } = useCreateOrGetConversation();
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const workspaceIdTyped = workspaceId as Id<"workspaces">;
  const channelIdTyped = channelId as Id<"channels">; 

  const membersData = useQuery(api.members.get, workspaceIdTyped ? { workspaceId: workspaceIdTyped } : "skip");
  const members = (membersData as MemberWithUser[] | undefined) ?? [];

  const unreadMessages = useGetUnreadCount(workspaceIdTyped) || {};

  const conversationsData = useQuery(api.conversations.listMyConversations, workspaceIdTyped ? { workspaceId: workspaceIdTyped } : "skip");
  const conversations = conversationsData || [];

  const memberIdToConversationId = useMemo(() => 
    Object.fromEntries(
      (conversations || [])
        .filter((c): c is Doc<"conversations"> & { otherMemberId: Id<"members"> } => !!c.otherMemberId)
        .map((c) => [c.otherMemberId, c._id])
    ), [conversations]);

  const { data: currentMember } = useCurrentMember({ workspaceId: workspaceIdTyped });

  const filteredMembers = useMemo(() => members.filter((member) => {
    if (!currentMember || member._id === currentMember._id) return false;
    const name = member.user?.name || member.user?.email || "";
    return name.toLowerCase().includes(search.toLowerCase().trim());
  }), [members, currentMember, search]);

  const [starred, setStarred] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem(`starred_dms_${workspaceIdTyped}`) || '[]');
    }
    return [];
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`starred_dms_${workspaceIdTyped}`, JSON.stringify(starred));
    }
  }, [starred, workspaceIdTyped]);

  const toggleStar = (memberId: string) => {
    setStarred((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [memberId, ...prev.filter(id => id !== memberId)] // Add to top when starring
    );
  };

  const dragItem = useRef<string | null>(null);
  const [draggedOverItem, setDraggedOverItem] = useState<string | null>(null);

  const handleDragStart = (id: string) => { dragItem.current = id; };
  const handleDragEnter = (id: string) => { if (dragItem.current !== id) setDraggedOverItem(id); };
  const handleDragLeave = () => { setDraggedOverItem(null); };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  
  const handleDrop = (targetId: string) => {
    if (dragItem.current && dragItem.current !== targetId && starred.includes(dragItem.current) && starred.includes(targetId)) {
      const currentDraggedItemId = dragItem.current;
      const newStarred = [...starred];
      const fromIndex = newStarred.indexOf(currentDraggedItemId);
      newStarred.splice(fromIndex, 1); // Remove item
      const toIndex = newStarred.indexOf(targetId); // Find target's new index
      newStarred.splice(toIndex, 0, currentDraggedItemId); // Insert at target's original position
        setStarred(newStarred);
    }
    dragItem.current = null;
    setDraggedOverItem(null);
  };
  const handleDragEnd = () => {
    dragItem.current = null;
    setDraggedOverItem(null);
  };
  
  const starredMembers = useMemo(() => 
    starred
      .map(id => filteredMembers.find(m => m._id === id))
      .filter(Boolean) as MemberWithUser[],
  [starred, filteredMembers]);

  const normalMembers = useMemo(() => 
    filteredMembers.filter((m) => !starred.includes(m._id)),
  [filteredMembers, starred]);

  const handleSelectMember = (memberId: Id<"members">) => {
    if (!workspaceIdTyped || !channelIdTyped) { 
      setError("Workspace ID or Channel ID is missing."); return;
    }
    const currentConversationIdParam = Array.isArray(conversationId) ? conversationId[0] : conversationId;
    const existingConversationId = memberIdToConversationId[memberId as string];
    const targetConversationSegment = existingConversationId || memberId;
    
    if (currentConversationIdParam === targetConversationSegment && router) { // 检查 router 是否存在
        const currentPath = window.location.pathname;
        if (currentPath.endsWith(targetConversationSegment)) return; // 已经是这个对话了
    }

    const targetPath = `/workspace/${workspaceIdTyped}/channel/${channelIdTyped}/dms/${targetConversationSegment}`;
    
    if (existingConversationId) {
      router.push(targetPath);
      return;
    }
    
    mutate(
      { workspaceId: workspaceIdTyped, memberId },
      {
        onSuccess: (newConversationId) => {
          router.push(`/workspace/${workspaceIdTyped}/channel/${channelIdTyped}/dms/${newConversationId || memberId}`);
        },
        onError: (err) => { setError("Failed to start conversation."); console.error(err); },
      }
    );
  };

  if (error) {
    return <div className="p-4 text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300 rounded-md m-4">{error}</div>;
  }

  const renderMemberItem = (member: MemberWithUser, isStarredItem: boolean) => {
      const thisConversationId = memberIdToConversationId[member._id as string] || member._id;
    const unreadCount = unreadMessages[member._id as string] || 0;
      const hasUnread = unreadCount > 0;
    const currentConversationIdParam = Array.isArray(conversationId) ? conversationId[0] : conversationId;
    const isActive = currentConversationIdParam === thisConversationId;

      return (
        <div
          key={member._id}
          className={cn(
          "group/item flex items-center justify-between pr-2 pl-2.5 mx-1.5 my-0.5 rounded-md transition-all duration-150 ease-in-out relative",
          isStarredItem && "cursor-grab active:cursor-grabbing py-1", // Starred items slightly taller for drag handle
          !isStarredItem && "py-1.5", // Normal items
          dragItem.current === member._id && "opacity-30 scale-98 shadow-inner bg-slate-200 dark:bg-slate-700",
          draggedOverItem === member._id && dragItem.current !== member._id && "bg-purple-100/50 dark:bg-purple-800/30 ring-1 ring-purple-300 dark:ring-purple-600",
          isActive 
            ? "bg-purple-600 text-white dark:bg-purple-500 dark:text-white" 
            : "hover:bg-slate-200/70 dark:hover:bg-slate-700/70 text-slate-700 dark:text-slate-200"
          )}
        draggable={isStarredItem}
        onDragStart={() => isStarredItem && handleDragStart(member._id)}
          onDragOver={handleDragOver} 
        onDragEnter={() => isStarredItem && handleDragEnter(member._id)}
        onDragLeave={() => isStarredItem && handleDragLeave()}
        onDrop={() => isStarredItem && handleDrop(member._id)}
          onDragEnd={handleDragEnd}
        >
        <div 
            className="flex items-center gap-2.5 flex-1 min-w-0 py-1"
            onClick={() => handleSelectMember(member._id as Id<"members">)} // Click area for navigation
          >
            <div className="relative flex-shrink-0">
            <AssigneeAvatar user={member.user} size={8} /> {/* Consistent small avatar */}
              {hasUnread && !isActive && (
              <span className={cn(
                  "absolute -top-0.5 -right-0.5 block h-2.5 w-2.5 rounded-full bg-red-500",
                  isActive ? "ring-purple-600 dark:ring-purple-500" : "ring-white dark:ring-slate-800" // Ring color based on active state bg
              )} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className={cn("truncate text-sm block", isActive ? "font-semibold" : "font-medium")}>
                {member.user?.name || member.user?.email || `User ${member._id.slice(0, 6)}`}
              </span>
              {hasUnread && (
              <span className={cn("text-xs font-medium mt-0.5 block", isActive ? "text-purple-100 dark:text-purple-200" : "text-red-500 dark:text-red-400")}>
                {unreadCount} new
                </span>
              )}
            </div>
        </div>
        
        {/* Star button */}
        <Button
            variant="ghost"
            size="icon"
            className={cn(
                "h-7 w-7 rounded-full ml-auto flex-shrink-0 p-1",
                isStarredItem 
                    ? "text-yellow-400 hover:text-yellow-500 opacity-80 hover:opacity-100" 
                    : "text-slate-400 dark:text-slate-500 hover:text-yellow-400 dark:hover:text-yellow-500 opacity-0 group-hover/item:opacity-100",
                isActive && isStarredItem && "dark:text-yellow-300 hover:text-yellow-400 dark:hover:text-yellow-200",
                isActive && !isStarredItem && "dark:text-slate-300 hover:text-yellow-400 dark:hover:text-yellow-200"

            )}
            onClick={e => { e.stopPropagation(); toggleStar(member._id); }}
            title={starred.includes(member._id) ? 'Unstar' : 'Star this member'}
            aria-label={starred.includes(member._id) ? 'Unstar' : 'Star'}
          >
            <StarIcon className="w-4 h-4" fill={starred.includes(member._id) ? "currentColor" : "none"} />
        </Button>
        {isStarredItem && <GripVerticalIcon className="h-5 w-5 text-slate-400 dark:text-slate-500 cursor-grab ml-1 flex-shrink-0 opacity-50 group-hover/item:opacity-100"/>}
        </div>
      );
  };

  // Helper to render sections, now without Collapsible
  const renderSection = (title: string, list: MemberWithUser[], isStarredItem: boolean, icon?: React.ReactNode) => {
    const showSection = (title === "Starred") 
        ? (list.length > 0 || search.trim() === "")
        : true; 

    if (!showSection && search.trim() !== "") return null;
    if (search.trim() !== "" && list.length === 0) return null;

    return (
      <div className="mb-2">
        <h3 className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider px-3 pt-3 pb-1.5 flex items-center">
          {icon && <span className="mr-1.5">{icon}</span>}
          {title}
        </h3>
        {list.length > 0 
            ? list.map(member => renderMemberItem(member, isStarredItem))
            : (search.trim() === "" && isStarredItem && <p className="px-3 py-2 text-xs text-slate-400 dark:text-slate-500 italic">Star conversations to see them here.</p>)
        }
         {/* Specifically for "Contacts" when it's empty AND no search term */}
        {list.length === 0 && !isStarredItem && search.trim() === "" && filteredMembers.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-slate-400 dark:text-slate-500 italic">No other members to show.</p>
        )}
      </div>
    );
  }


  return (
    // Sidebar root - width is controlled by ResizablePanel in DmsLayout.tsx
    <div className="h-full bg-slate-100 dark:bg-slate-800 flex flex-col border-r border-slate-200 dark:border-slate-700 shadow-sm">
      {/* Header */}
      <div className="p-4 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between h-[49px] flex-shrink-0 bg-white dark:bg-slate-800 shadow-sm">
        <span className="flex items-center gap-2 font-semibold text-base">
            <MessageSquareTextIcon className="h-5 w-5 text-purple-600 dark:text-purple-400"/>
            Direct Messages
        </span>
       
      </div>
      
      {/* Search Input */}
      <div className="px-3 pt-3 pb-2.5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="relative">
            <Input
                type="search"
                className="w-full h-9 pl-9 pr-3 rounded-md bg-slate-100 dark:bg-slate-700 text-sm placeholder-slate-400 dark:placeholder-slate-500 border-slate-200 dark:border-slate-600 focus:ring-1 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-purple-500 dark:focus:border-purple-400"
                placeholder="Search members..."
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      {/* Member Lists Area */}
      <div className="flex-1 overflow-y-auto py-1.5 messages-scrollbar">
        {error && <div className="m-2 p-2 text-xs text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-500/30 rounded-md">{error}</div>}
        
        {renderSection("Starred", starredMembers, true, <StarIcon className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />)}
        {renderSection("Direct Messages", normalMembers, false, <UsersIcon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />)}
        
        {filteredMembers.length === 0 && search.trim() !== "" && (
             <p className="px-3 py-6 text-center text-sm text-slate-400 dark:text-slate-500 italic">No members found matching "{search}".</p>
          )}
      </div>
    </div>
  );
}