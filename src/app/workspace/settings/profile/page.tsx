"use client";

import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { useUpdateUser } from "@/features/auth/api/use-update-user";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"; 
import { Loader2, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser();
  const { mutate: updateUser, isPending: isUpdating } = useUpdateUser();
  const [name, setName] = useState(user?.name || "");
  const signIn = useAction(api.auth.signIn);
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="size-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    router.push("/auth");
    return null;
  }

  const handleSubmit = async () => {
    try {
      await updateUser({ name }, {
        onSuccess: () => {
          toast.success("Profile updated successfully!");
          router.back();
        },
        onError: () => {
          toast.error("Failed to update profile.");
        }
      });
    } catch (error) {
      console.error("Profile update error:", error);
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) {
      toast.error("No email address found.");
      return;
    }

    try {
      const resetUrl = `${window.location.origin}/auth/reset-password?email=${encodeURIComponent(user.email)}`;
      
      await signIn({
        provider: "password",
        params: {
          flow: "reset",
          email: user.email,
          redirect: {
            success: resetUrl,
            error: window.location.origin + "/workspace/settings/profile"
          }
        },
      });
      toast.success("Password reset email sent. Please check your inbox.");
    } catch (error) {
      console.error("Password reset error:", error);
      toast.error("Failed to send password reset email.");
    }
  };

  return (
    <div className="container max-w-3xl py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Profile Settings</h1>
      </div>

      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Avatar>
            <AvatarImage src={user.image || undefined} alt={user.name || "User"} />
            <AvatarFallback>
              {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            disabled={isUpdating}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={user.email || ""}
            disabled
            placeholder="Enter your email"
          />
        </div>

        <div className="flex justify-end space-x-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isUpdating || !name.trim() || name === user.name}
          >
            {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>

        <Separator className="my-8" />

        <div>
          <h2 className="text-xl font-semibold mb-4">Password</h2>
          <div className="space-y-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Need to change your password? Click the button below to reset it via email.
            </p>
            <Button 
              variant="outline" 
              className="space-x-2"
              onClick={handleResetPassword}
            >
              <KeyRound className="h-4 w-4" />
              <span>Reset Password</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}