"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { 
  CalendarIcon, 
  Search, 
  Filter, 
  X, 
  Hash, 
  MessageCircle, 
  User, 
  Clock,
  Tag,
  CheckCircle,
  XCircle,
  Calendar as CalendarIconLucide,
  Sparkles,
  FileText,
  Heart
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface FilterConversationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: Id<"workspaces">;
  onFiltersApplied: (filters: ConversationFilters) => void;
}

export interface ConversationFilters {
  searchTerm?: string;
  selectedChannels?: string[];
  selectedUsers?: string[];
  dateRange?: {
    from: Date;
    to: Date;
  };
  messageType?: "all" | "channel" | "dm" | "threads";
  hasAttachments?: boolean;
  hasReactions?: boolean;
  isUnread?: boolean;
  sortBy?: "newest" | "oldest" | "relevance";
}

export const FilterConversationModal = ({
  open,
  onOpenChange,
  workspaceId,
  onFiltersApplied,
}: FilterConversationModalProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{from: Date; to: Date} | undefined>();
  const [messageType, setMessageType] = useState<"all" | "channel" | "dm" | "threads">("all");
  const [hasAttachments, setHasAttachments] = useState(false);
  const [hasReactions, setHasReactions] = useState(false);
  const [isUnread, setIsUnread] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "relevance">("newest");

  // Get channels and members data
  const channels = useQuery(api.channels.get, { workspaceId });
  const members = useQuery(api.members.get, { workspaceId });

  const filteredChannels = channels?.filter((channel: any) =>
    channel.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredMembers = members?.filter((member: any) =>
    member.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleChannelToggle = (channelId: string) => {
    setSelectedChannels(prev =>
      prev.includes(channelId)
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  };

  const handleUserToggle = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleApplyFilters = () => {
    const filters: ConversationFilters = {
      searchTerm: searchTerm.trim() || undefined,
      selectedChannels: selectedChannels.length > 0 ? selectedChannels : undefined,
      selectedUsers: selectedUsers.length > 0 ? selectedUsers : undefined,
      dateRange,
      messageType,
      hasAttachments,
      hasReactions,
      isUnread,
      sortBy,
    };

    onFiltersApplied(filters);
    onOpenChange(false);
    toast.success("🎯 Filters applied successfully!");
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setSelectedChannels([]);
    setSelectedUsers([]);
    setDateRange(undefined);
    setMessageType("all");
    setHasAttachments(false);
    setHasReactions(false);
    setIsUnread(false);
    setSortBy("newest");
    toast.success("🧹 All filters cleared!");
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (searchTerm.trim()) count++;
    if (selectedChannels.length > 0) count++;
    if (selectedUsers.length > 0) count++;
    if (dateRange) count++;
    if (messageType !== "all") count++;
    if (hasAttachments) count++;
    if (hasReactions) count++;
    if (isUnread) count++;
    if (sortBy !== "newest") count++;
    return count;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-white border shadow-xl">
        <DialogHeader className="pb-6 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
              <Filter className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <span className="text-gray-900">Filter Conversations</span>
              {getActiveFiltersCount() > 0 && (
                <Badge variant="secondary" className="ml-3 bg-blue-50 text-blue-700 border-blue-200">
                  {getActiveFiltersCount()} active
                </Badge>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8 py-2">
          {/* Search Term */}
          <div className="space-y-3">
            <Label htmlFor="search" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Messages
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="search"
                placeholder="Search for specific words, phrases, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200 transition-colors"
              />
            </div>
          </div>

          {/* Message Type */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Message Type
            </Label>
            <Select value={messageType} onValueChange={(value) => setMessageType(value as any)}>
              <SelectTrigger className="h-11 bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200">
                <SelectValue placeholder="Select message type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gray-500" />
                    All Messages
                  </div>
                </SelectItem>
                <SelectItem value="channel">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-gray-500" />
                    Channel Messages
                  </div>
                </SelectItem>
                <SelectItem value="dm">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-gray-500" />
                    Direct Messages
                  </div>
                </SelectItem>
                <SelectItem value="threads">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-gray-500" />
                    Thread Replies
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Channels */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Hash className="w-4 h-4" />
                Channels 
                {selectedChannels.length > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {selectedChannels.length} selected
                  </Badge>
                )}
              </Label>
              <div className="border border-gray-200 rounded-lg p-4 max-h-40 overflow-y-auto bg-white">
                {filteredChannels.map((channel: any) => (
                  <div key={channel._id} className="flex items-center space-x-3 py-2 hover:bg-gray-50 rounded-md px-2 -mx-2">
                    <Checkbox
                      id={`channel-${channel._id}`}
                      checked={selectedChannels.includes(channel._id)}
                      onCheckedChange={() => handleChannelToggle(channel._id)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <label
                      htmlFor={`channel-${channel._id}`}
                      className="flex items-center gap-2 text-sm font-medium cursor-pointer flex-1"
                    >
                      <Hash className="w-4 h-4 text-gray-500" />
                      {channel.name}
                    </label>
                  </div>
                ))}
                {filteredChannels.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-6">
                    No channels found
                  </p>
                )}
              </div>
            </div>

            {/* Users */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <User className="w-4 h-4" />
                Users
                {selectedUsers.length > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {selectedUsers.length} selected
                  </Badge>
                )}
              </Label>
              <div className="border border-gray-200 rounded-lg p-4 max-h-40 overflow-y-auto bg-white">
                {filteredMembers.map((member: any) => (
                  <div key={member._id} className="flex items-center space-x-3 py-2 hover:bg-gray-50 rounded-md px-2 -mx-2">
                    <Checkbox
                      id={`user-${member._id}`}
                      checked={selectedUsers.includes(member._id)}
                      onCheckedChange={() => handleUserToggle(member._id)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <label
                      htmlFor={`user-${member._id}`}
                      className="flex items-center gap-2 text-sm font-medium cursor-pointer flex-1"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      <span className="truncate">
                        {member.user?.name || member.user?.email || "Unknown User"}
                      </span>
                    </label>
                  </div>
                ))}
                {filteredMembers.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-6">
                    No users found
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Date Range */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              Date Range
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal h-11 bg-white border-gray-200 hover:bg-gray-50",
                    !dateRange && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange ? (
                    `${format(dateRange.from, "LLL dd, y")} - ${format(dateRange.to, "LLL dd, y")}`
                  ) : (
                    "Select date range (optional)"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="range"
                  defaultMonth={dateRange?.from}
                  selected={dateRange}
                  onSelect={(range) => setDateRange(range as any)}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
            {dateRange && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDateRange(undefined)}
                className="w-full mt-2 text-gray-600 hover:text-gray-800"
              >
                <X className="w-4 h-4 mr-2" />
                Clear date range
              </Button>
            )}
          </div>

          <Separator className="my-6" />

          {/* Additional Filters */}
          <div className="space-y-4">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Additional Filters
            </Label>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors">
                <Checkbox
                  id="hasAttachments"
                  checked={hasAttachments}
                  onCheckedChange={(checked) => setHasAttachments(checked as boolean)}
                  className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <label htmlFor="hasAttachments" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <FileText className="w-4 h-4 text-gray-500" />
                  Has attachments
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors">
                <Checkbox
                  id="hasReactions"
                  checked={hasReactions}
                  onCheckedChange={(checked) => setHasReactions(checked as boolean)}
                  className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <label htmlFor="hasReactions" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <Heart className="w-4 h-4 text-gray-500" />
                  Has reactions
                </label>
              </div>

              <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors">
                <Checkbox
                  id="isUnread"
                  checked={isUnread}
                  onCheckedChange={(checked) => setIsUnread(checked as boolean)}
                  className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                />
                <label htmlFor="isUnread" className="text-sm font-medium cursor-pointer flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-gray-500" />
                  Unread only
                </label>
              </div>
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Sort By
            </Label>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
              <SelectTrigger className="h-11 bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200">
                <SelectValue placeholder="Select sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    Newest First
                  </div>
                </SelectItem>
                <SelectItem value="oldest">
                  <div className="flex items-center gap-2">
                    <CalendarIconLucide className="w-4 h-4 text-gray-500" />
                    Oldest First
                  </div>
                </SelectItem>
                <SelectItem value="relevance">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gray-500" />
                    Most Relevant
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="flex justify-between pt-6 border-t border-gray-100">
          <Button 
            variant="outline" 
            onClick={handleClearFilters}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <X className="w-4 h-4 mr-2" />
            Clear All
          </Button>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleApplyFilters}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Apply Filters
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}; 