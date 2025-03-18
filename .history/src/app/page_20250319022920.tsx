"use client";

import { Button } from "@/components/ui/button";
import { useAuthActions, useAuthToken } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";

export default function Home() {
  const { signOut } = useAuthActions();
  const token = useAuthToken();
  const router = useRouter();

  // 通过 Convex 查询获取用户信息（请确保在 Convex 后端定义了 "getUser" 查询）
  const user = useQuery("getUser");

  const handleSignOut = async () => {
    await signOut();
    // 签出后跳转到登录页面或其他页面
    router.push("/login");
  };

  return (
    <div>
      {token && user ? (
        <div>
          <p>当前登录用户：{user.name}</p>
          <Button onClick={handleSignOut}>Sign Out</Button>
        </div>
      ) : (
        <p>未登录</p>
      )}
    </div>
  );
}
