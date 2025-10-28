"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Settings, 
  Users, 
  Trash2, 
  Edit3,
  Save,
  X,
  Plus,
  Crown,
  AlertTriangle,
  MoreHorizontal,
  UserMinus
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

import { useWorkspaceId } from "@/hooks/use-workspace-id";
import { useGetWorkSpace } from "@/features/workspaces/api/use-get-workspace";
import { useCurrentMember } from "@/features/members/api/use-current-member";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useUpdateMember } from "@/features/members/api/use-update-member";
import { useRemoveMember } from "@/features/members/api/use-remove-member";
import { useUpdateWorkspace } from "@/features/workspaces/api/use-update-workspace";
import { useRemoveWorkspace } from "@/features/workspaces/api/use-remove-workspace";
import { EnhancedInviteModal } from "@/components/invitations/enhanced-invite-modal";
import { toast } from "sonner";
import { useEnhancedInviteModal } from "@/features/invitations/store/use-enhanced-invite-modal";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { useUpdateUser } from "@/features/auth/api/use-update-user";


export default function WorkspaceSettingsPage() {
  const router = useRouter();
  const workspaceId = useWorkspaceId();
  
  const { data: workspace, isLoading: workspaceLoading } = useGetWorkSpace({ id: workspaceId });
  const { data: currentMember } = useCurrentMember({ workspaceId });
  const { data: members } = useGetMembers({ workspaceId });
  const { mutate: updateMember } = useUpdateMember();
  const { mutate: removeMember } = useRemoveMember();
  const { mutate: updateWorkspace, isPending: isUpdating } = useUpdateWorkspace();
  const { mutate: removeWorkspace, isPending: isRemoving } = useRemoveWorkspace();
  const [inviteModalOpen, setInviteModalOpen] = useEnhancedInviteModal();
  const { data: currentUser } = useCurrentUser();
  const { mutate: updateUser, isPending: isUpdatingUser } = useUpdateUser();

  const [activeTab, setActiveTab] = useState("general");
  const [isEditing, setIsEditing] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // 用户编辑状态
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  // 初始化 workspace 数据
  useEffect(() => {
    if (workspace) {
      setWorkspaceName(workspace.name);
    }
  }, [workspace]);

  // 初始化用户数据
  useEffect(() => {
    if (currentUser) {
      setUserName(currentUser.name || "");
      setUserEmail(currentUser.email || "");
    }
  }, [currentUser]);

  // 检查是否是管理员
  const isAdmin = currentMember?.role === "admin";

  const handleSaveWorkspace = async () => {
    if (!workspaceName.trim()) {
      toast.error("Workspace name is required");
      return;
    }

    try {
      await updateWorkspace({
        id: workspaceId,
        name: workspaceName.trim(),
      });
      toast.success("Workspace updated successfully!");
      setIsEditing(false);
    } catch (error) {
      toast.error("Failed to update workspace");
    }
  };

  const handleDeleteWorkspace = async () => {
    try {
      await removeWorkspace({ id: workspaceId });
      toast.success("Workspace deleted successfully!");
      router.push("/");
    } catch (error) {
      toast.error("Failed to delete workspace");
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: "admin" | "member") => {
    try {
      await updateMember({ id: memberId, role: newRole });
      toast.success(`Member role updated to ${newRole}`);
    } catch (error) {
      toast.error("Failed to update member role");
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await removeMember({ id: memberId });
      toast.success("Member removed successfully");
    } catch (error) {
      toast.error("Failed to remove member");
    }
  };

  const handleUpdateProfile = async () => {
    if (!userName.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      await updateUser({ name: userName.trim() });
      toast.success("Profile updated successfully!");
      setIsEditingProfile(false);
    } catch (error) {
      toast.error("Failed to update profile");
    }
  };

  if (workspaceLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <AlertTriangle className="w-12 h-12 text-gray-400 mb-4" />
        <p className="text-gray-500">Workspace not found</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50">
      <div className="max-w-6xl mx-auto p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-200 scrollbar-track-blue-50" style={{maxHeight: 'calc(100vh - 48px)'}}>
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Workspace Settings</h1>
          </div>
          <p className="text-gray-600">
            Manage your workspace settings, members, and preferences
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white p-1 rounded-lg shadow-sm">
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="members" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Members
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            {/* User Profile Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Profile</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                  >
                    {isEditingProfile ? (
                      <>
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={currentUser?.image} />
                    <AvatarFallback className="bg-blue-100 text-blue-600 font-semibold text-xl">
                      {currentUser?.name?.[0] || currentUser?.email?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="user-name">Name</Label>
                        <Input
                          id="user-name"
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          disabled={!isEditingProfile}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="user-email">Email</Label>
                        <Input
                          id="user-email"
                          value={userEmail}
                          disabled
                          className="mt-1 bg-gray-50"
                        />
                        <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                      </div>
                    </div>
                  </div>
                </div>

                {isEditingProfile && (
                  <div className="flex gap-3">
                    <Button 
                      onClick={handleUpdateProfile}
                      disabled={isUpdatingUser}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Save Profile
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditingProfile(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Separator />

            {/* Workspace Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Workspace Information</span>
                  {isAdmin && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(!isEditing)}
                    >
                      {isEditing ? (
                        <>
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-4 h-4 mr-2" />
                          Edit
                        </>
                      )}
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-2xl font-bold text-blue-600">
                      {workspace.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="workspace-name">Workspace Name</Label>
                        <Input
                          id="workspace-name"
                          value={workspaceName}
                          onChange={(e) => setWorkspaceName(e.target.value)}
                          disabled={!isEditing}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="flex gap-3">
                    <Button 
                      onClick={handleSaveWorkspace}
                      disabled={isUpdating}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Save Changes
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Danger Zone</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-red-800">Delete Workspace</h3>
                      <p className="text-sm text-red-600">
                        Permanently delete this workspace and all its data. This action cannot be undone.
                      </p>
                    </div>
                    {isAdmin && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Are you absolutely sure?</DialogTitle>
                            <DialogDescription>
                              This action cannot be undone. This will permanently delete the workspace
                              "{workspace.name}" and remove all associated data.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <DialogClose asChild>
                              <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button
                              variant="destructive"
                              onClick={handleDeleteWorkspace}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete Workspace
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Members Tab */}
          <TabsContent value="members" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Team Members ({members?.length || 0})</span>
                  {isAdmin && (
                    <Button size="sm" onClick={() => setInviteModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Invite Members
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {members?.map((member) => (
                    <div key={member._id} className="flex items-center justify-between p-4 rounded-lg border bg-white hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={member.user?.image} />
                          <AvatarFallback className="bg-blue-100 text-blue-600 font-semibold">
                            {member.user?.name?.[0] || member.user?.email?.[0] || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-gray-900">{member.user?.name || member.user?.email}</p>
                          <p className="text-sm text-gray-500">{member.user?.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={member.role === "admin" ? "default" : "secondary"} className="px-3 py-1">
                          {member.role === "admin" && <Crown className="w-3 h-3 mr-1" />}
                          {member.role}
                        </Badge>
                        {isAdmin && member.userId !== currentMember?.userId && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleUpdateMemberRole(
                                  member._id, 
                                  member.role === "admin" ? "member" : "admin"
                                )}
                              >
                                <Crown className="w-4 h-4 mr-2" />
                                {member.role === "admin" ? "Remove Admin" : "Make Admin"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleRemoveMember(member._id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <UserMinus className="w-4 h-4 mr-2" />
                                Remove Member
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Enhanced Invite Modal */}
      <EnhancedInviteModal workspaceId={workspaceId} open={inviteModalOpen} setOpen={setInviteModalOpen} />
    </div>
  );
}
