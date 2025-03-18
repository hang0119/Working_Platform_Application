import { useRouter } from "next/navigation";
import { useAuthToken } from "@convex-dev/auth/react";
import { useEffect } from "react";

export default function ProtectedPage() {
  const router = useRouter();
  const token = useAuthToken(); // 如果登录成功会有token

  useEffect(() => {
    if (!token) {
      // 未登录时重定向到 /auth
      router.push("/auth");
    }
  }, [token, router]);

  return token ? <div>受保护的内容</div> : null;
}
