"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useChannelId } from "@/hooks/use-channel-id";
import { 
  MessageSquareText, 
  Search, 
  Filter, 
  Clock, 
  Users, 
  ChevronDown,
  SortAsc,
  Calendar,
  Hash,
  MessageCircle,
  Star,
  EyeOff,
  AlertTriangle,
  MessageSquare,
  Loader
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel 
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

type SortBy = "recent" | "oldest" | "replies" | "channel";
type FilterBy = "all" | "unread" | "starred" | "participated";

export default function ThreadsPage() {
  const { workspaceId, channelId } = useParams();
  const workspaceIdTyped = workspaceId as Id<"workspaces">;
  const channelIdTyped = channelId as Id<"channels">;
  
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [filterBy, setFilterBy] = useState<FilterBy>("all");
  const [isClient, setIsClient] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setIsClient(true);
    setCurrentTime(new Date());
  }, []);

  // Get threads data
  const threadsResult = useQuery(api.messages.getThreads, {
    workspaceId: workspaceIdTyped,
    channelId: channelIdTyped,
  });

  // Parse Quill content function - defined before useMemo
  const parseQuillContent = (body: string) => {
    try {
      // Parse the Quill delta format
      const delta = JSON.parse(body);
      if (delta.ops && Array.isArray(delta.ops)) {
        return delta.ops
          .map((op: any) => {
            if (typeof op.insert === 'string') {
              return op.insert;
            }
            return '';
          })
          .join('')
          .trim();
      }
      return body;
    } catch (error) {
      // If parsing fails, return the original body
      return body;
    }
  };

  // Filter and sort threads
  const filteredAndSortedThreads = useMemo(() => {
    if (!threadsResult || !Array.isArray(threadsResult)) {
      return [];
    }

    // Apply filters
    let filtered = threadsResult;
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(thread => {
        const parsedContent = parseQuillContent(thread.body).toLowerCase();
        const authorName = (thread.author.name || '').toLowerCase();
        const searchLower = searchQuery.toLowerCase();
        
        return parsedContent.includes(searchLower) || authorName.includes(searchLower);
      });
    }
    
    // Status filter
    if (filterBy !== 'all') {
      filtered = filtered.filter(thread => {
        switch (filterBy) {
          case 'unread':
            return !thread.isRead;
          case 'starred':
            return thread.isStarred;
          case 'participated':
            return thread.threadCount > 0;
          default:
            return true;
        }
      });
    }
    
    // Sort
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          return b.lastReplyAt - a.lastReplyAt;
        case 'oldest':
          return a.createdAt - b.createdAt;
        case 'replies':
          return b.threadCount - a.threadCount;
        case 'channel':
          return a.channel.name.localeCompare(b.channel.name);
        default:
          return 0;
      }
    });
    
    return sorted;
  }, [threadsResult, searchQuery, filterBy, sortBy]);

  // Handler functions
  const handleMarkAsRead = (threadId: string) => {
    // TODO: Implement mark as read functionality
    toast.success('Thread marked as read!');
  };

  const handleToggleStar = (threadId: string) => {
    // TODO: Implement toggle star functionality
    toast.success('Thread starred!');
  };

  const formatDate = (timestamp: number) => {
    if (!isClient || !currentTime) {
      return 'Loading...'; // Default for SSR
    }
    
    const date = new Date(timestamp);
    const now = currentTime;
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} min ago`;
    } else if (diffInMinutes < 24 * 60) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInMinutes < 7 * 24 * 60) {
      const days = Math.floor(diffInMinutes / (24 * 60));
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };



  const getSortIcon = () => {
    switch (sortBy) {
      case "recent":
        return <Clock className="w-4 h-4" />;
      case "oldest":
        return <Calendar className="w-4 h-4" />;
      case "replies":
        return <MessageCircle className="w-4 h-4" />;
      case "channel":
        return <Hash className="w-4 h-4" />;
      default:
        return <SortAsc className="w-4 h-4" />;
    }
  };

  const getFilterIcon = () => {
    switch (filterBy) {
      case "unread":
        return <EyeOff className="w-4 h-4" />;
      case "starred":
        return <Star className="w-4 h-4" />;
      case "participated":
        return <Users className="w-4 h-4" />;
      default:
        return <Filter className="w-4 h-4" />;
    }
  };

  // All conditional logic AFTER all hooks have been called
  
  // Show loading if data is still being fetched
  if (threadsResult === undefined) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader className="h-6 w-6 animate-spin text-black mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading threads...</p>
          <p className="text-gray-500 text-sm mt-1">This may take a moment</p>
        </div>
      </div>
    );
  }

  // Handle error cases
  if (!workspaceIdTyped) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Workspace not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b bg-white shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <MessageSquareText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Threads</h1>
              <p className="text-sm text-gray-500">
                {filteredAndSortedThreads.length} thread{filteredAndSortedThreads.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {getSortIcon()}
                  Sort
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setSortBy("recent")}>
                  <Clock className="w-4 h-4 mr-2" />
                  Most Recent
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("oldest")}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Oldest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("replies")}>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Most Replies
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy("channel")}>
                  <Hash className="w-4 h-4 mr-2" />
                  Channel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  {getFilterIcon()}
                  Filter
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Filter by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setFilterBy("all")}>
                  <MessageSquareText className="w-4 h-4 mr-2" />
                  All Threads
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy("unread")}>
                  <EyeOff className="w-4 h-4 mr-2" />
                  Unread
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy("starred")}>
                  <Star className="w-4 h-4 mr-2" />
                  Starred
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilterBy("participated")}>
                  <Users className="w-4 h-4 mr-2" />
                  Participated
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search threads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10 bg-gray-50 border-gray-200 focus:bg-white focus:border-blue-300 focus:ring-blue-200 transition-colors"
          />
        </div>
      </div>

      {/* Threads List */}
      <div className="flex-1 overflow-y-auto">
        {/* Empty state */}
        {filteredAndSortedThreads.length === 0 && (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquareText className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchQuery || filterBy !== 'all' ? 'No matching threads' : 'No threads yet'}
              </h3>
              <p className="text-gray-500 leading-relaxed mb-4">
                {searchQuery || filterBy !== 'all' 
                  ? 'We couldn\'t find any threads matching your search. Try different keywords or clear your filters.'
                  : 'Threads appear when people reply to messages. Start a conversation and watch the discussions grow!'}
              </p>
              {(searchQuery || filterBy !== 'all') && (
                <div className="flex gap-2 flex-wrap justify-center">
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-colors"
                    >
                      Clear search
                    </button>
                  )}
                  {filterBy !== 'all' && (
                    <button
                      onClick={() => setFilterBy('all')}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium bg-blue-50 px-4 py-2 rounded-full hover:bg-blue-100 transition-colors"
                    >
                      Show all threads
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Thread list */}
        {filteredAndSortedThreads.length > 0 && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {filteredAndSortedThreads.map((thread) => (
                <div
                  key={thread._id}
                  className="bg-white rounded-lg border border-gray-200 hover:border-blue-200 hover:shadow-md active:shadow-lg active:border-blue-300 transition-all duration-200 cursor-pointer group"
                  onClick={() => {
                    // Navigate to thread
                    window.location.href = `/workspace/${workspaceId}/channel/${channelId}?parentMessageId=${thread._id}`;
                  }}
                  title="Click to view thread"
                >
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <Avatar className="w-12 h-12 ring-2 ring-gray-100">
                          <AvatarImage src={thread.author.image} alt={thread.author.name} />
                          <AvatarFallback 
                            className="bg-purple-600 text-white font-semibold text-lg" 
                            title={thread.author.name || 'Unknown User'}
                          >
                            {thread.author.name?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="font-semibold text-gray-900 text-base">
                            {thread.author.name || 'Unknown User'}
                          </span>
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full font-medium" title={new Date(thread.createdAt).toLocaleString()}>
                            {formatDate(thread.createdAt)}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full">
                            <Hash className="w-3 h-3" />
                            <span className="font-medium">{thread.channel?.name || 'general'}</span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-4 line-clamp-3 leading-relaxed">
                          {parseQuillContent(thread.body) || 'No content'}
                        </p>
                        
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-4 text-xs flex-wrap">
                            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-medium">
                              <MessageSquare className="w-3 h-3" />
                              <span>
                                {thread.threadCount} {thread.threadCount === 1 ? 'reply' : 'replies'}
                              </span>
                            </div>
                            {thread.lastReplyAt && (
                              <span className="text-gray-500 flex items-center gap-1">
                                <span className="text-gray-400">•</span>
                                Last reply {formatDate(thread.lastReplyAt)}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {!thread.isRead && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full" title="Unread"></div>
                            )}
                            {thread.isStarred && (
                              <div title="Starred">
                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 