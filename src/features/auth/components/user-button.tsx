"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import { LogOut, UserCog } from "lucide-react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/features/auth/api/use-current-user";
import { useState } from "react";

interface CurrentUserData {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export const UserButton = () => {
  const { signOut } = useAuthActions();
  const { data: currentUser, isLoading } = useCurrentUser() as {
    data: CurrentUserData | null;
    isLoading: boolean;
  };
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (isLoading) {
    return (
      <div className="size-10 sm:size-11 rounded-full bg-slate-300 dark:bg-slate-700 animate-pulse" />
    );
  }

  if (!currentUser) return null;

  const { image, name, email } = currentUser;
  const displayName = name?.trim() || email?.trim() || "User";
  const avatarFallback = displayName.charAt(0).toUpperCase();

  const handleConfirmLogout = async () => {
    await signOut();
    router.replace("/auth");
  };

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className="outline-none relative rounded-lg transition-all duration-150 ease-in-out
            hover:ring-2 hover:ring-purple-400 hover:ring-offset-2 hover:ring-offset-[#3F0E40] dark:hover:ring-offset-[#2F0A30]
            focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#3F0E40] dark:focus-visible:ring-offset-[#2F0A30]"
          aria-label="User menu"
        >
          <Avatar className="rounded-lg size-10 sm:size-11 hover:opacity-90 transition-opacity shadow-md border-2 border-transparent hover:border-purple-400/50">
            <AvatarImage
              className="rounded-md"
              alt={displayName}
              src={image || undefined}
              loading="lazy"
            />
            <AvatarFallback
              className={cn(
                "rounded-md text-white font-semibold",
                "bg-[#c523c0] p-4"
              )}
            >
              {avatarFallback}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          side="right"
          sideOffset={10}
          className="z-[99] w-60 bg-white dark:bg-slate-800 shadow-xl rounded-xl border dark:border-slate-700 p-0"
        >
          <div className="px-3 py-3 border-b dark:border-slate-700">
            <p
              className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate"
              title={displayName}
            >
              {displayName}
            </p>
            {email && (
              <p
                className="text-xs text-slate-500 dark:text-slate-400 truncate"
                title={email}
              >
                {email}
              </p>
            )}
          </div>

          <div className="py-1">
            <DropdownMenuItem
              onClick={() => setShowLogoutConfirm(true)}
              className="h-9 text-sm text-red-600 dark:text-red-400 hover:!bg-red-100 dark:hover:!bg-red-500/20 hover:!text-red-700 dark:hover:!text-red-300 cursor-pointer m-1 rounded-md focus:!bg-red-100 dark:focus:!bg-red-600/30"
            >
              <LogOut className="size-4 mr-2.5" />
              Logout
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Logout confirmation dialog */}
      <Dialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Are you sure you want to log out?</DialogTitle>
          </DialogHeader>
          <div className="text-sm text-slate-600 dark:text-slate-300">
            You will be redirected to the login page.
          </div>
          <DialogFooter className="pt-4 gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={handleConfirmLogout}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
