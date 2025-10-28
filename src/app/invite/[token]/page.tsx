"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader, Mail, Clock, User, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import Link from "next/link";
import { motion } from "framer-motion";

const InvitePage = () => {
  const params = useParams();
  const router = useRouter();
  const token = params?.token as string;
  
  const currentUserQuery = useCurrentUser();
  const currentUser = currentUserQuery?.data;
  const invitationQuery = useQuery(
    api.invitations.getInvitationByToken,
    token ? { inviteToken: token } : "skip"
  );
  const invitation = invitationQuery?.data;
  const isLoading = invitationQuery?.isLoading ?? true;

  // Handle missing token
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Invitation Link</h2>
              <p className="text-gray-600 mb-6">
                The invitation link is malformed or incomplete.
              </p>
              <Link href="/">
                <Button className="w-full">
                  Go to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }
  
  const acceptInvitation = useMutation(api.invitations.acceptInvitation);
  const [isAccepting, setIsAccepting] = useState(false);

  const handleAcceptInvitation = async () => {
    if (!token) return;
    
    setIsAccepting(true);
    try {
      const result = await acceptInvitation({ inviteToken: token });
      toast.success("Successfully joined the workspace!");
      router.push(`/workspace/${result.workspaceId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to accept invitation");
    } finally {
      setIsAccepting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>;
      case "expired":
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      case "accepted":
        return <Badge className="bg-green-100 text-green-800">Accepted</Badge>;
      case "cancelled":
        return <Badge className="bg-gray-100 text-gray-800">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-6 h-6 text-blue-500" />;
      case "expired":
        return <XCircle className="w-6 h-6 text-red-500" />;
      case "accepted":
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      case "cancelled":
        return <AlertTriangle className="w-6 h-6 text-gray-500" />;
      default:
        return <Mail className="w-6 h-6 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600">Loading invitation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Invitation</h2>
              <p className="text-gray-600 mb-6">
                This invitation link is invalid or has been removed.
              </p>
              <Link href="/">
                <Button className="w-full">
                  Go to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const isExpired = invitation.expiresAt < Date.now();
  const canAccept = invitation.status === "pending" && !isExpired && currentUser;
  const isWrongEmail = currentUser && currentUser.email !== invitation.email;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            <div className="flex justify-center mb-4">
              {getStatusIcon(invitation.status)}
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Workspace Invitation
            </CardTitle>
            <CardDescription className="text-gray-600">
              You've been invited to join a workspace
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Workspace Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Workspace Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Workspace:</span>
                  <span className="font-medium">{invitation.workspace?.name || "Unknown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Role:</span>
                  <Badge variant="outline" className="capitalize">
                    {invitation.role}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  {getStatusBadge(invitation.status)}
                </div>
              </div>
            </div>

            {/* Invitation Info */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Invitation Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Invited by:</span>
                  <span className="font-medium">{invitation.inviter?.name || invitation.inviter?.email || "Unknown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-medium">{invitation.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Expires:</span>
                  <span className={`font-medium ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
                    {new Date(invitation.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Personal Message */}
            {invitation.message && (
              <div className="bg-green-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-2">Personal Message</h3>
                <p className="text-sm text-gray-700 italic">"{invitation.message}"</p>
              </div>
            )}

            {/* Status Messages */}
            {!currentUser && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                  <p className="text-sm text-yellow-800">
                    You need to sign in to accept this invitation.
                  </p>
                </div>
              </div>
            )}

            {isWrongEmail && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                  <div className="text-sm text-red-800">
                    <p className="font-medium">Email mismatch</p>
                    <p>This invitation is for {invitation.email}, but you're signed in as {currentUser.email}.</p>
                  </div>
                </div>
              </div>
            )}

            {isExpired && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                  <p className="text-sm text-red-800">
                    This invitation has expired. Please contact the workspace admin for a new invitation.
                  </p>
                </div>
              </div>
            )}

            {invitation.status === "accepted" && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  <p className="text-sm text-green-800">
                    You've already accepted this invitation and joined the workspace.
                  </p>
                </div>
              </div>
            )}

            {invitation.status === "cancelled" && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertTriangle className="w-5 h-5 text-gray-600 mr-2" />
                  <p className="text-sm text-gray-800">
                    This invitation has been cancelled by the workspace admin.
                  </p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {canAccept && !isWrongEmail && (
                <Button 
                  onClick={handleAcceptInvitation}
                  disabled={isAccepting}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {isAccepting ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Accepting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accept Invitation
                    </>
                  )}
                </Button>
              )}

              {!currentUser && (
                <div className="space-y-2">
                  <Link href="/auth">
                    <Button className="w-full">
                      <User className="w-4 h-4 mr-2" />
                      Sign In to Accept
                    </Button>
                  </Link>
                </div>
              )}

              <Link href="/">
                <Button variant="outline" className="w-full">
                  Go to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default InvitePage; 