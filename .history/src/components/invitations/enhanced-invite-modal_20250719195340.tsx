"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Mail,
  Plus,
  X,
  Users,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Trash2,
  UserPlus,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useSendEmailInvitation } from "@/features/invitations/api/use-send-email-invitation";
import { useSendBatchInvitations } from "@/features/invitations/api/use-send-batch-invitations";
import { useGetWorkspaceInvitations } from "@/features/invitations/api/use-get-workspace-invitations";
import { useCancelInvitation } from "@/features/invitations/api/use-cancel-invitation";
import { Id } from "@/convex/_generated/dataModel";

interface InvitationFormData {
  email: string;
  role: "admin" | "member";
  message: string;
}

interface EnhancedInviteModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  workspaceId: Id<"workspaces">;
  workspaceName: string;
}

export const EnhancedInviteModal = ({
  open,
  setOpen,
  workspaceId,
  workspaceName,
}: EnhancedInviteModalProps) => {
  const [activeTab, setActiveTab] = useState("single");
  
  // Single invitation form
  const [singleForm, setSingleForm] = useState<InvitationFormData>({
    email: "",
    role: "member",
    message: "",
  });

  // Batch invitation form
  const [batchEmails, setBatchEmails] = useState<string[]>([""]);
  const [batchRole, setBatchRole] = useState<"admin" | "member">("member");
  const [batchMessage, setBatchMessage] = useState("");

  // API hooks
  const { mutate: sendSingleInvite, isPending: isSendingSingle } = useSendEmailInvitation();
  const { mutate: sendBatchInvites, isPending: isSendingBatch } = useSendBatchInvitations();
  const { data: invitations = [], isLoading: isLoadingInvitations } = useGetWorkspaceInvitations({
    workspaceId,
  });
  const { mutate: cancelInvitation, isPending: isCancelling } = useCancelInvitation();

  // Handle single invitation
  const handleSendSingleInvite = async () => {
    if (!singleForm.email.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    sendSingleInvite({
      workspaceId,
      email: singleForm.email.trim(),
      role: singleForm.role,
      message: singleForm.message.trim() || undefined,
    }, {
      onSuccess: (result) => {
        if (result) {
          toast.success(
            <div>
              <p>✅ Invitation sent to {singleForm.email}</p>
              <p className="text-sm text-muted-foreground mt-1">
                🔔 They will receive a notification and can accept instantly from their activity feed.
              </p>
            </div>,
            { duration: 6000 }
          );
          
          setSingleForm({ email: "", role: "member", message: "" });
          setActiveTab("manage");
        }
      },
      onError: (error) => {
        toast.error(error.message || "Failed to send invitation");
      }
    });
  };

  // Handle batch invitations
  const handleSendBatchInvites = async () => {
    const validEmails = batchEmails.filter(email => email.trim() !== "");
    if (validEmails.length === 0) {
      toast.error("Please enter at least one email address");
      return;
    }

    sendBatchInvites({
      workspaceId,
      invitations: validEmails.map(email => ({
        email: email.trim(),
        role: batchRole,
        message: batchMessage.trim() || undefined,
      })),
    }, {
      onSuccess: (result) => {
        if (result) {
          const successCount = result.filter(r => r.success).length;
          const failCount = result.filter(r => !r.success).length;
          
          if (successCount > 0) {
            toast.success(
              <div>
                <p>✅ {successCount} invitation{successCount > 1 ? 's' : ''} sent successfully</p>
                <p className="text-sm text-muted-foreground mt-1">
                  🔔 All invitees will receive notifications and can accept instantly from their activity feed.
                </p>
              </div>,
              { duration: 6000 }
            );
          }
          if (failCount > 0) {
            const failedEmails = result.filter(r => !r.success).map(r => r.email);
            toast.error(
              <div>
                <p>{failCount} invitation{failCount > 1 ? 's' : ''} failed:</p>
                <p className="text-xs">{failedEmails.join(', ')}</p>
              </div>
            );
          }

          setBatchEmails([""]);
          setBatchMessage("");
          setActiveTab("manage");
        }
      },
      onError: (error) => {
        toast.error(error.message || "Failed to send batch invitations");
      }
    });
  };

  // Add email field for batch invites
  const addEmailField = () => {
    setBatchEmails([...batchEmails, ""]);
  };

  // Remove email field for batch invites
  const removeEmailField = (index: number) => {
    if (batchEmails.length > 1) {
      setBatchEmails(batchEmails.filter((_, i) => i !== index));
    }
  };

  // Update email field for batch invites
  const updateEmailField = (index: number, value: string) => {
    const updated = [...batchEmails];
    updated[index] = value;
    setBatchEmails(updated);
  };

  // Copy invitation link


  // Handle cancel invitation
  const handleCancelInvitation = (invitationId: Id<"invitations">) => {
    cancelInvitation({ invitationId }, {
      onSuccess: () => {
        toast.success("Invitation cancelled successfully");
      },
      onError: (error) => {
        toast.error(error.message || "Failed to cancel invitation");
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case "accepted":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Accepted</Badge>;
      case "expired":
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Expired</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-100 text-gray-800"><XCircle className="w-3 h-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Invite People to {workspaceName}
          </DialogTitle>
          <DialogDescription>
            Send invitation notifications directly to users. They'll receive notifications in their activity feed and can accept instantly.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="single" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Single Invite
            </TabsTrigger>
            <TabsTrigger value="batch" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Batch Invite
            </TabsTrigger>
            <TabsTrigger value="manage" className="flex items-center gap-2">
              <MoreHorizontal className="w-4 h-4" />
              Manage
            </TabsTrigger>
          </TabsList>

          <div className="mt-6 h-[400px] overflow-y-auto">
            <TabsContent value="single" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Send Individual Invitation</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@company.com"
                      value={singleForm.email}
                      onChange={(e) => setSingleForm({ ...singleForm, email: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={singleForm.role} onValueChange={(value: "admin" | "member") => setSingleForm({ ...singleForm, role: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Personal Message (Optional)</Label>
                    <Textarea
                      id="message"
                      placeholder="Hi! I'd like to invite you to join our team workspace..."
                      value={singleForm.message}
                      onChange={(e) => setSingleForm({ ...singleForm, message: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={handleSendSingleInvite}
                    disabled={isSendingSingle || !singleForm.email.trim()}
                    className="w-full"
                  >
                    {isSendingSingle ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Invitation
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="batch" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Send Multiple Invitations</CardTitle>
                  <CardDescription>
                    Invite multiple people at once with the same role and message.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email Addresses</Label>
                    <div className="space-y-2">
                      {batchEmails.map((email, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            type="email"
                            placeholder={`colleague${index + 1}@company.com`}
                            value={email}
                            onChange={(e) => updateEmailField(index, e.target.value)}
                          />
                          {batchEmails.length > 1 && (
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => removeEmailField(index)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addEmailField}
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Another Email
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Role for All</Label>
                    <Select value={batchRole} onValueChange={(value: "admin" | "member") => setBatchRole(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">Member</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Personal Message (Optional)</Label>
                    <Textarea
                      placeholder="Hi! I'd like to invite you all to join our team workspace..."
                      value={batchMessage}
                      onChange={(e) => setBatchMessage(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button
                    onClick={handleSendBatchInvites}
                    disabled={isSendingBatch || batchEmails.every(email => !email.trim())}
                    className="w-full"
                  >
                    {isSendingBatch ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send All Invitations
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>



            <TabsContent value="manage" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Manage Invitations</CardTitle>
                  <CardDescription>
                    View and manage all workspace invitations.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingInvitations ? (
                    <div className="text-center py-8">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                      <p className="text-gray-600">Loading invitations...</p>
                    </div>
                  ) : invitations.length === 0 ? (
                    <div className="text-center py-8">
                      <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No invitations sent yet</p>
                      <p className="text-sm text-gray-500">Start by sending your first invitation!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {invitations.map((invitation) => (
                        <div
                          key={invitation._id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{invitation.email}</span>
                              {getStatusBadge(invitation.status)}
                              <Badge variant="outline" className="capitalize">
                                {invitation.role}
                              </Badge>
                            </div>
                            <div className="text-sm text-gray-600">
                              Invited by {invitation.inviter?.name || invitation.inviter?.email} •{" "}
                              {new Date(invitation.createdAt).toLocaleDateString()}
                              {invitation.expiresAt && (
                                <> • Expires {new Date(invitation.expiresAt).toLocaleDateString()}</>
                              )}
                            </div>
                            {invitation.message && (
                              <div className="text-sm text-gray-500 italic mt-1">
                                "{invitation.message}"
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {invitation.status === "pending" && (
                                  <DropdownMenuItem
                                    onClick={() => handleCancelInvitation(invitation._id)}
                                    disabled={isCancelling}
                                    className="text-red-600"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Cancel
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}; 