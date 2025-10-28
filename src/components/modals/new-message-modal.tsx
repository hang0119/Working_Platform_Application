"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useCreateMessage } from "@/features/messages/api/use-create-message";
import { useCreateOrGetConversation } from "@/features/conversations/api/use-create-or-get-conversation";
import { useGenerateUploadUrl } from "@/features/upload/api/use-generate-upload-url";
import { useRouter } from "next/navigation";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  Send, 
  Search, 
  Hash, 
  MessageCircle, 
  User, 
  X,
  AtSign,
  ImageIcon,
  Paperclip,
  Smile,
  Bold,
  Italic,
  Underline,
  ChevronDown,
  UserPlus,
  FileText,
  Users,
  Clock,
  Star,
  CheckCircle,
  Mail,
  Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmojiPopover } from "@/components/emoji-popover";

interface NewMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: Id<"workspaces">;
  channelId: Id<"channels">;
  preSelectedChannel?: Id<"channels">;
  preSelectedUser?: Id<"members">;
}

type MessageType = "channel" | "dm";

export const NewMessageModal = ({
  open,
  onOpenChange,
  workspaceId,
  channelId,
  preSelectedChannel,
  preSelectedUser,
}: NewMessageModalProps) => {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [messageType, setMessageType] = useState<MessageType>("channel");
  const [selectedChannel, setSelectedChannel] = useState<Id<"channels"> | null>(preSelectedChannel || null);
  const [selectedUser, setSelectedUser] = useState<Id<"members"> | null>(preSelectedUser || null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Get current member
  const { data: currentMember } = useCurrentMember({ workspaceId });

  // Get channels and members data
  const channels = useQuery(api.channels.get, { workspaceId });
  const members = useQuery(api.members.get, { workspaceId });

  // Mutations
  const { mutate: createMessage, isPending: isCreatingMessage } = useCreateMessage();
  const { mutate: createOrGetConversation, isPending: isCreatingConversation } = useCreateOrGetConversation();
  const { mutate: generateUploadUrl } = useGenerateUploadUrl();

  // Filter channels and users based on search term
  const filteredChannels = channels?.filter((channel: any) =>
    channel.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredMembers = members?.filter((member: any) =>
    member._id !== currentMember?._id &&
    (member.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     member.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  useEffect(() => {
    if (open) {
      setMessageType("channel");
      setSelectedChannel(preSelectedChannel || null);
      setSelectedUser(preSelectedUser || null);
      setSubject("");
      setBody("");
      setSearchTerm("");
      setSelectedFile(null);
      // Focus the textarea after a short delay
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
  }, [open, preSelectedChannel, preSelectedUser]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error("📁 File size must be less than 5MB");
        return;
      }
      setSelectedFile(file);
      toast.success("📎 File attached successfully!");
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("🗑️ File removed");
  };

  const handleEmojiSelect = (emoji: any) => {
    setBody(prev => prev + emoji.native);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    if (!body.trim() && !selectedFile) {
      toast.error("📝 Please enter a message or select a file");
      return;
    }

    if (!currentMember) {
      toast.error("🚫 You must be a member of this workspace to send messages");
      return;
    }

    try {
      setIsUploading(true);

      let imageId: Id<"_storage"> | undefined;

      // Upload file if selected
      if (selectedFile) {
        const uploadUrl = await generateUploadUrl({}, { throwError: true });
        
        if (!uploadUrl) {
          throw new Error("Failed to generate upload URL");
        }
        
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": selectedFile.type },
          body: selectedFile,
        });

        if (!result.ok) {
          throw new Error("Failed to upload file");
        }

        const { storageId } = await result.json();
        imageId = storageId;
      }

      if (messageType === "channel" && selectedChannel) {
        // Send channel message
        await createMessage({
          body,
          image: imageId,
          workspaceId,
          channelId: selectedChannel,
        }, { throwError: true });

        toast.success("🎉 Message sent successfully!");
        onOpenChange(false);
        
        // Navigate to the channel
        router.push(`/workspace/${workspaceId}/channel/${selectedChannel}`);
      } else if (messageType === "dm" && selectedUser) {
        // Create or get conversation first
        const conversationId = await createOrGetConversation({
          workspaceId,
          memberId: selectedUser,
        }, { throwError: true });

        // Send DM
        await createMessage({
          body,
          image: imageId,
          workspaceId,
          conversationId,
        }, { throwError: true });

        toast.success("💬 Direct message sent successfully!");
        onOpenChange(false);
        
        // Navigate to the conversation
        router.push(`/workspace/${workspaceId}/channel/${channelId}/dms/${conversationId}`);
      } else {
        toast.error("📋 Please select a channel or user");
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      toast.error("❌ Failed to send message. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const isLoading = isCreatingMessage || isCreatingConversation || isUploading;

  const getSelectedRecipientInfo = () => {
    if (messageType === "channel" && selectedChannel) {
      const channel = channels?.find((c: any) => c._id === selectedChannel);
      return {
        name: channel?.name || "Unknown Channel",
        icon: <Hash className="w-4 h-4 text-blue-600" />,
        type: "channel"
      };
    } else if (messageType === "dm" && selectedUser) {
      const member = members?.find((m: any) => m._id === selectedUser);
      return {
        name: member?.user?.name || member?.user?.email || "Unknown User",
        icon: <User className="w-4 h-4 text-green-600" />,
        type: "dm"
      };
    }
    return null;
  };

  const recipientInfo = getSelectedRecipientInfo();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white border shadow-xl">
        <DialogHeader className="pb-6 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
              <Send className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <span className="text-gray-900">New Message</span>
              {recipientInfo && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-gray-500">To:</span>
                  {recipientInfo.icon}
                  <span className="text-sm font-medium text-gray-700">{recipientInfo.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {recipientInfo.type === "channel" ? "Channel" : "Direct Message"}
                  </Badge>
                </div>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Message Type Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Message Type
            </Label>
            <div className="flex gap-3">
              <Button
                variant={messageType === "channel" ? "default" : "outline"}
                size="sm"
                onClick={() => setMessageType("channel")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 transition-all",
                  messageType === "channel" 
                    ? "bg-blue-600 hover:bg-blue-700 text-white" 
                    : "border-gray-200 text-gray-700 hover:bg-gray-50"
                )}
              >
                <Hash className="w-4 h-4" />
                Channel Message
              </Button>
              <Button
                variant={messageType === "dm" ? "default" : "outline"}
                size="sm"
                onClick={() => setMessageType("dm")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 transition-all",
                  messageType === "dm" 
                    ? "bg-green-600 hover:bg-green-700 text-white" 
                    : "border-gray-200 text-gray-700 hover:bg-gray-50"
                )}
              >
                <MessageCircle className="w-4 h-4" />
                Direct Message
              </Button>
            </div>
          </div>

          {/* Recipient Selection */}
          <div className="space-y-4">
            <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              {messageType === "channel" ? <Hash className="w-4 h-4" /> : <Users className="w-4 h-4" />}
              {messageType === "channel" ? "Select Channel" : "Select Recipient"}
            </Label>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder={`Search ${messageType === "channel" ? "channels" : "members"}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200 transition-colors"
              />
            </div>

            {/* Selection List */}
            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto bg-white">
              {messageType === "channel" ? (
                <div className="p-3 space-y-1">
                  {filteredChannels.map((channel: any) => (
                    <div
                      key={channel._id}
                      onClick={() => setSelectedChannel(channel._id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200",
                        selectedChannel === channel._id 
                          ? "bg-blue-50 border border-blue-200 shadow-sm" 
                          : "hover:bg-gray-50"
                      )}
                    >
                      <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                        <Hash className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <span className="font-medium text-gray-900">{channel.name}</span>
                        <p className="text-xs text-gray-500">Channel</p>
                      </div>
                      {selectedChannel === channel._id && (
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  ))}
                  {filteredChannels.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-6">
                      No channels found
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-3 space-y-1">
                  {filteredMembers.map((member: any) => (
                    <div
                      key={member._id}
                      onClick={() => setSelectedUser(member._id)}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200",
                        selectedUser === member._id 
                          ? "bg-green-50 border border-green-200 shadow-sm" 
                          : "hover:bg-gray-50"
                      )}
                    >
                      <Avatar className="w-8 h-8 ring-2 ring-white">
                        <AvatarImage src={member.user?.image} />
                        <AvatarFallback className="bg-green-50 text-green-700 font-semibold">
                          {member.user?.name?.charAt(0).toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <span className="font-medium text-gray-900 block truncate">
                          {member.user?.name || "Unknown User"}
                        </span>
                        {member.user?.email && (
                          <p className="text-xs text-gray-500 truncate">
                            {member.user.email}
                          </p>
                        )}
                      </div>
                      {selectedUser === member._id && (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      )}
                    </div>
                  ))}
                  {filteredMembers.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-6">
                      No members found
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Subject (optional) */}
          <div className="space-y-3">
            <Label htmlFor="subject" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Subject <span className="text-xs text-gray-500 font-normal">(optional)</span>
            </Label>
            <Input
              id="subject"
              placeholder="Enter a subject for your message..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="h-11 bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200 transition-colors"
            />
          </div>

          {/* Message Body */}
          <div className="space-y-3">
            <Label htmlFor="body" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Message
            </Label>
            <div className="relative">
              <Textarea
                ref={textareaRef}
                id="body"
                placeholder="Type your message here..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={handleKeyDown}
                className="min-h-[120px] resize-none bg-white border-gray-200 focus:border-blue-300 focus:ring-blue-200 transition-colors"
                rows={5}
              />
              
              {/* Toolbar */}
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <EmojiPopover onEmojiSelect={handleEmojiSelect}>
                  <Button variant="ghost" size="sm" type="button" className="h-8 w-8 p-0 hover:bg-gray-100">
                    <Smile className="w-4 h-4 text-gray-500" />
                  </Button>
                </EmojiPopover>
                
                <Button
                  variant="ghost"
                  size="sm"
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                  <ImageIcon className="w-4 h-4 text-gray-500" />
                </Button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Character count */}
              <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                {body.length} characters
              </div>
            </div>
            
            {/* File Preview */}
            {selectedFile && (
              <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Paperclip className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-blue-900 block truncate">
                    {selectedFile.name}
                  </span>
                  <span className="text-xs text-blue-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveFile}
                  type="button"
                  className="h-8 w-8 p-0 text-blue-600 hover:bg-blue-100"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Keyboard Shortcut Hint */}
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
            <Zap className="w-4 h-4" />
            <span>
              Press <kbd className="px-2 py-1 bg-white border border-gray-200 rounded text-xs font-mono">Ctrl</kbd> + 
              <kbd className="px-2 py-1 bg-white border border-gray-200 rounded text-xs font-mono ml-1">Enter</kbd> to send
            </span>
          </div>
        </div>

        <DialogFooter className="flex justify-between pt-6 border-t border-gray-100">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={isLoading || (!body.trim() && !selectedFile) || (!selectedChannel && !selectedUser)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Sending...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Send Message
              </div>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}; 