"use client";

import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { format, isToday, isYesterday } from "date-fns";
import { 
  SendHorizonal, 
  Search, 
  Filter, 
  Clock, 
  Edit3,
  ChevronDown,
  Calendar,
  Hash,
  MessageCircle,
  RefreshCw,
  FileText,
  Send,
  Trash2,
  MoreHorizontal,
  Copy,
  Forward,
  AlertTriangle,
  Loader
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel 
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useDeleteDraft } from "@/features/messages/api/use-delete-draft";
import { useSendDraft } from "@/features/messages/api/use-send-draft";
import { useUpdateDraft } from "@/features/messages/api/use-update-draft";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@/components/editor"), { ssr: false });

interface DraftMessage {
  _id: Id<"drafts">;
  body: string;
  image?: string;
  createdAt: number;
  updatedAt: number;
  channelId?: Id<"channels">;
  conversationId?: Id<"conversations">;
  recipient?: {
    name?: string;
    image?: string;
  } | null;
  channel?: {
    name: string;
  };
}

type SortBy = "recent" | "oldest" | "channel";
type FilterBy = "all" | "channel" | "dm";

export default function DraftsSentPage() {
  const params = useParams();
  const workspaceId = useWorkspaceId();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [filterBy, setFilterBy] = useState<FilterBy>("all");
  const [activeTab, setActiveTab] = useState<"drafts" | "sent">("drafts");
  // Inline editing state
  const [editingDraft, setEditingDraft] = useState<DraftMessage | null>(null);
  const [editContent, setEditContent] = useState<string>("");
  // 在组件顶部 state 区域添加 deletingDraftId
  const [deletingDraftId, setDeletingDraftId] = useState<Id<"drafts"> | null>(null);

  const workspaceIdTyped = workspaceId as Id<"workspaces">;

  // Get current member - use defensive query handling
  const currentMemberQuery = useCurrentMember({ workspaceId: workspaceIdTyped });
  const { data: currentMember } = currentMemberQuery || { data: undefined };

  // Get drafts - use defensive query handling
  const drafts = useQuery(
    api.messages.getDrafts,
    workspaceIdTyped && currentMember ? { workspaceId: workspaceIdTyped, memberId: currentMember._id } : "skip"
  );

  const draftsLoading = drafts === undefined;

  // Get sent messages - use defensive query handling
  const sentMessages = useQuery(
    api.messages.getSentMessages,
    workspaceIdTyped && currentMember ? { workspaceId: workspaceIdTyped, memberId: currentMember._id } : "skip"
  );

  const sentLoading = sentMessages === undefined;

  // Draft mutation hooks
  const { mutate: deleteDraft } = useDeleteDraft();
  const { mutate: sendDraft, isPending: isSending } = useSendDraft();
  const { mutate: updateDraft, isPending: isUpdating } = useUpdateDraft();

  // Force refresh data
  const forceRefresh = () => {
    // setRefreshKey(prev => prev + 1); // This line is removed as per the new_code
    toast.success("Data refreshed");
  };

  // Inline update draft handler
  const handleInlineUpdateDraft = async (draft: DraftMessage, body: string) => {
    if (!body.trim()) {
      toast.error("Draft content cannot be empty");
      return;
    }
    updateDraft(
      { id: draft._id, body },
      {
        onSuccess: () => {
          toast.success("Draft updated successfully");
          setEditingDraft(null);
          setEditContent("");
          setTimeout(() => forceRefresh(), 100);
        },
        onError: (error: Error) => {
          handleMutationError(error, "update draft");
        },
      }
    );
  };

  // 替换 handleInlineDeleteDraft，不再用 window.confirm
  const handleInlineDeleteDraft = (draftId: Id<"drafts">) => {
    deleteDraft(
      { id: draftId },
      {
        onSuccess: () => {
          toast.success("Draft deleted successfully");
          setDeletingDraftId(null);
          setTimeout(() => forceRefresh(), 100);
        },
        onError: (error: Error) => {
          handleMutationError(error, "delete draft");
        },
      }
    );
  };

  const filteredAndSortedDrafts = useMemo(() => {
    if (!drafts) return [];

    let filtered = drafts;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(draft =>
        draft.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draft.recipient?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        draft.channel?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply type filter
    switch (filterBy) {
      case "channel":
        filtered = filtered.filter(draft => draft.channelId);
        break;
      case "dm":
        filtered = filtered.filter(draft => draft.conversationId);
        break;
      default:
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case "recent":
        filtered.sort((a, b) => b.updatedAt - a.updatedAt);
        break;
      case "oldest":
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case "channel":
        filtered.sort((a, b) => {
          const aName = a.channel?.name || a.recipient?.name || "";
          const bName = b.channel?.name || b.recipient?.name || "";
          return aName.localeCompare(bName);
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [drafts, searchQuery, sortBy, filterBy]);

  const filteredAndSortedSent = useMemo(() => {
    if (!sentMessages) return [];

    let filtered = sentMessages;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(message =>
        message.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.recipient?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        message.channel?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply type filter
    switch (filterBy) {
      case "channel":
        filtered = filtered.filter(message => message.channelId);
        break;
      case "dm":
        filtered = filtered.filter(message => message.conversationId);
        break;
      default:
        break;
    }

    // Apply sorting
    switch (sortBy) {
      case "recent":
        filtered.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case "oldest":
        filtered.sort((a, b) => a.createdAt - b.createdAt);
        break;
      case "channel":
        filtered.sort((a, b) => {
          const aName = a.channel?.name || a.recipient?.name || "";
          const bName = b.channel?.name || b.recipient?.name || "";
          return aName.localeCompare(bName);
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [sentMessages, searchQuery, sortBy, filterBy]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    if (isToday(date)) {
      return format(date, "HH:mm");
    } else if (isYesterday(date)) {
      return "Yesterday";
    } else {
      return format(date, "MMM d");
    }
  };

  const handleSendDraft = (draftId: Id<"drafts">) => {
    if (isSending) return;

    // Find the draft to get its channel/conversation info
    const draft = drafts?.find(d => d._id === draftId);
    if (!draft) {
      toast.error("Draft not found");
      return;
    }
    
    sendDraft(
      { id: draftId },
      {
        onSuccess: () => {
          toast.success("Draft sent successfully");
          // Navigate to the channel or conversation
          if (draft.channelId) {
            router.push(`/workspace/${workspaceId}/channel/${draft.channelId}`);
          } else if (draft.conversationId) {
            router.push(`/workspace/${workspaceId}/channel/${params.channelId}/dms/${draft.conversationId}`);
          }
        },
        onError: (error: Error) => {
          handleMutationError(error, "send draft");
        },
      }
    );
  };

  const handleCopyMessage = (messageId: Id<"messages">) => {
    // Find the message to copy
    const message = sentMessages?.find(m => m._id === messageId);
    if (!message) {
      toast.error("Message not found");
      return;
    }

    // Copy message body to clipboard
    navigator.clipboard.writeText(message.body).then(() => {
    toast.success("Message copied to clipboard");
    }).catch(() => {
      toast.error("Failed to copy message");
    });
  };

  const handleForwardMessage = () => {
    // TODO: Implement forward message functionality
    toast.success("Forward message functionality coming soon");
  };

  const getSortIcon = () => {
    switch (sortBy) {
      case "recent":
        return <Clock className="w-4 h-4" />;
      case "oldest":
        return <Calendar className="w-4 h-4" />;
      case "channel":
        return <Hash className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getFilterIcon = () => {
    switch (filterBy) {
      case "channel":
        return <Hash className="w-4 h-4" />;
      case "dm":
        return <MessageCircle className="w-4 h-4" />;
      default:
        return <Filter className="w-4 h-4" />;
    }
  };

  const isLoading = draftsLoading || sentLoading;

  // Handle error cases
  if (!workspaceIdTyped) {
    return (
      <div className="h-full flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="p-6 bg-gray-100 rounded-2xl shadow-lg mb-4">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          </div>
          <p className="text-lg font-medium text-gray-700">Workspace not found</p>
          <p className="text-sm text-gray-500 mt-1">Please check your workspace URL and try again</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen w-full">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-6 h-6 animate-spin text-black" />
          <span className="text-base text-slate-500 mt-2">Loading messages...</span>
        </div>
      </div>
    );
  }

  // Add error boundary for mutations
  const handleMutationError = (error: Error, operation: string) => {
    console.error(`${operation} error:`, error);
    toast.error(`Failed to ${operation.toLowerCase()}`);
    // No need to resetAllStates() here as we are not using Dialogs
  };

  // Slack 紫色按钮样式
  const slackBtn = "rounded-full font-normal flex items-center gap-1 px-3 py-1.5 text-[15px] shadow-sm bg-[#611f69] text-white hover:bg-[#4a154b] transition border-none";
  const slackBtnOutline = "rounded-full font-normal flex items-center gap-1 px-3 py-1.5 text-[15px] shadow-sm border border-[#611f69] text-[#611f69] bg-white hover:bg-[#f6eef8] transition";

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b bg-gray-50 border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-xl shadow-lg">
              <SendHorizonal className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Drafts & Sent</h1>
              <p className="text-sm text-gray-600 font-medium">
                {activeTab === "drafts" 
                  ? `${filteredAndSortedDrafts.length} draft${filteredAndSortedDrafts.length !== 1 ? 's' : ''}`
                  : `${filteredAndSortedSent.length} sent message${filteredAndSortedSent.length !== 1 ? 's' : ''}`
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm">
                  {getSortIcon()}
                  Sort
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="shadow-lg border-gray-200">
                <DropdownMenuLabel className="text-gray-800">Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSortBy("recent")} className="hover:bg-gray-50">
                  <Clock className="w-4 h-4 mr-2 text-gray-600" />
                  Most Recent
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("oldest")} className="hover:bg-gray-50">
                  <Calendar className="w-4 h-4 mr-2 text-gray-600" />
                  Oldest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("channel")} className="hover:bg-gray-50">
                  <Hash className="w-4 h-4 mr-2 text-gray-600" />
                  Channel/Recipient
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm">
                  {getFilterIcon()}
                  Filter
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="shadow-lg border-gray-200">
                <DropdownMenuLabel className="text-gray-800">Filter by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setFilterBy("all")} className="hover:bg-gray-50">
                  <SendHorizonal className="w-4 h-4 mr-2 text-gray-600" />
                  All Messages
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy("channel")} className="hover:bg-gray-50">
                  <Hash className="w-4 h-4 mr-2 text-gray-600" />
                  Channels
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy("dm")} className="hover:bg-gray-50">
                  <MessageCircle className="w-4 h-4 mr-2 text-gray-600" />
                  Direct Messages
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 border-gray-200 focus:border-gray-400 focus:ring-gray-100 transition-all duration-200 shadow-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "drafts" | "sent")} className="flex-1 flex flex-col">
        <div className="px-6 py-3 border-b bg-gray-50">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-white shadow-sm border border-gray-200">
            <TabsTrigger value="drafts" className="flex items-center gap-2 data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700 data-[state=active]:border-orange-200 transition-all duration-200">
              <FileText className="w-4 h-4" />
              Drafts
              {filteredAndSortedDrafts.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-orange-100 text-orange-700">
                  {filteredAndSortedDrafts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent" className="flex items-center gap-2 data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:border-green-200 transition-all duration-200">
              <Send className="w-4 h-4" />
              Sent
              {filteredAndSortedSent.length > 0 && (
                <Badge variant="secondary" className="ml-1 bg-green-100 text-green-700">
                  {filteredAndSortedSent.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Drafts Tab */}
        <TabsContent value="drafts" className="flex-1 overflow-hidden m-0">
          <div className="h-full max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
          {filteredAndSortedDrafts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <div className="p-6 bg-orange-100 rounded-2xl mb-6 shadow-lg">
                  <FileText className="w-12 h-12 text-orange-500" />
              </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {searchQuery ? "No drafts found" : "No drafts yet"}
              </h3>
                <p className="text-gray-600 max-w-md text-base leading-relaxed">
                {searchQuery 
                    ? "Try adjusting your search terms or filters to find what you're looking for." 
                    : "Draft messages you save will appear here for easy access later. Start typing and use the 'Save Draft' button!"
                }
              </p>
            </div>
          ) : (
              <div className="p-4 space-y-4">
              {filteredAndSortedDrafts.map((draft) => (
                  <Card key={draft._id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-orange-400 bg-white hover:bg-orange-50 transform hover:scale-[1.02]">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-800 border-orange-200">
                            {draft.channelId ? (
                              <>
                                <Hash className="w-3 h-3 mr-1" />
                                {draft.channel?.name}
                              </>
                            ) : (
                              <>
                                <MessageCircle className="w-3 h-3 mr-1" />
                                {draft.recipient?.name}
                              </>
                            )}
                          </Badge>
                            <span className="text-xs text-gray-600 font-medium">
                            Draft • {formatDate(draft.updatedAt)}
                          </span>
                        </div>
                      </div>
                      
                      {/* Inline 操作按钮区 */}
                      <div className="flex gap-2">
                        {editingDraft?._id === draft._id ? null : (
                          <Button size="sm" className={slackBtn} onClick={() => { setEditingDraft(draft); setEditContent(draft.body); }}>
                            <Edit3 className="w-4 h-4 mr-1 text-white" />Edit
                          </Button>
                        )}
                        {editingDraft?._id === draft._id ? null : (
                          deletingDraftId === draft._id ? (
                            <div className="flex gap-1 items-center">
                              <span className="text-xs text-gray-600">Delete this draft?</span>
                              <Button size="sm" className={slackBtn} onClick={() => handleInlineDeleteDraft(draft._id)}>
                                Yes
                              </Button>
                              <Button size="sm" className={slackBtnOutline} onClick={() => setDeletingDraftId(null)}>
                                No
                              </Button>
                            </div>
                          ) : (
                            <Button size="sm" className={slackBtn} onClick={() => setDeletingDraftId(draft._id)}>
                              <Trash2 className="w-4 h-4 mr-1 text-white" />Delete
                            </Button>
                          )
                        )}
                        {editingDraft?._id === draft._id ? null : (
                          <Button size="sm" className={slackBtn} onClick={() => handleSendDraft(draft._id)}>
                            <Send className="w-4 h-4 mr-1 text-white" />Send
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                      {editingDraft?._id === draft._id ? (
                        <div>
                          <Editor
                            key={`edit-draft-${draft._id}`}
                            defaultValue={editContent ? [{ insert: editContent }] : undefined}
                            variant="update"
                            onCancel={() => setEditingDraft(null)}
                            onSubmit={({ body }) => handleInlineUpdateDraft(draft, body)}
                            disabled={isUpdating}
                          />
                          <div className="flex gap-2 mt-2">
                            <Button size="sm" className={slackBtn} onClick={() => handleInlineUpdateDraft(draft, editContent)} disabled={isUpdating}>
                              Save
                            </Button>
                            <Button size="sm" className={slackBtnOutline} onClick={() => setEditingDraft(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-700 line-clamp-3 leading-relaxed">
                          {draft.body}
                        </div>
                      )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          </div>
        </TabsContent>

        {/* Sent Tab */}
        <TabsContent value="sent" className="flex-1 overflow-hidden m-0">
          <div className="h-full max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
          {filteredAndSortedSent.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <div className="p-6 bg-green-100 rounded-2xl mb-6 shadow-lg">
                  <Send className="w-12 h-12 text-green-500" />
              </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {searchQuery ? "No sent messages found" : "No sent messages yet"}
              </h3>
                <p className="text-gray-600 max-w-md text-base leading-relaxed">
                {searchQuery 
                    ? "Try adjusting your search terms or filters to find what you're looking for." 
                    : "Messages you send will appear here for easy reference. Start chatting to see your sent messages!"
                }
              </p>
            </div>
          ) : (
              <div className="p-4 space-y-4">
              {filteredAndSortedSent.map((message) => (
                  <Card key={message._id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-green-400 bg-white hover:bg-green-50 transform hover:scale-[1.02]">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 border-green-200">
                            {message.channelId ? (
                              <>
                                <Hash className="w-3 h-3 mr-1" />
                                {message.channel?.name}
                              </>
                            ) : (
                              <>
                                <MessageCircle className="w-3 h-3 mr-1" />
                                {message.recipient?.name}
                              </>
                            )}
                          </Badge>
                            <span className="text-xs text-gray-600 font-medium">
                            Sent • {formatDate(message.createdAt)}
                          </span>
                          {message.threadCount && message.threadCount > 0 && (
                              <div className="flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                              <MessageCircle className="w-3 h-3" />
                              {message.threadCount} repl{message.threadCount === 1 ? 'y' : 'ies'}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="hover:bg-green-100 transition-colors duration-200">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="shadow-lg border-green-200">
                            <DropdownMenuItem onClick={() => handleCopyMessage(message._id)} className="hover:bg-green-50">
                              <Copy className="w-4 h-4 mr-2 text-green-600" />
                            Copy Message
                          </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleForwardMessage()} className="hover:bg-blue-50">
                              <Forward className="w-4 h-4 mr-2 text-blue-600" />
                            Forward Message
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                      <div className="text-sm text-gray-700 line-clamp-3 leading-relaxed">
                      {message.body}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
} 