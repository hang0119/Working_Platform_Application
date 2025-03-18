"use client";

import { Button } from "@/components/ui/button";
import { useAuth, useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { signOut } = useAuthActions();
  const { user } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    // 可选择刷新页面或者重定向到登录页面
    router.push("/login");
  };

  return (
    <div>
      {user ? "Logged IN!" : "Not logged in!"}
      <Button onClick={handleSignOut}>
        SignOut
      </Button>
    </div>
  );
}
