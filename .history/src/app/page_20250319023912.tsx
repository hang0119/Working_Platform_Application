"use client";

import { Button } from "@/components/ui/button";
import { useAuthActions, useAuthToken } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";

export default function Home() {
  const { signOut } = useAuthActions();
  const token = useAuthToken(); // 如果用户已登录，这里会有 token，否则为 undefined/null
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div>
      {token ? "Logged IN!" : "Not logged in!"}
      <Button onClick={handleSignOut}>
        SignOut
      </Button>
    </div>
  );
}
