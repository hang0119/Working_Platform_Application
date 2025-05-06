import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SignInFlow } from "../types";
import { TriangleAlert } from "lucide-react";

interface SignInCardProps {
  setState: (state: SignInFlow) => void;
}

export const SignInCard = ({ setState }: SignInCardProps) => {
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const onPasswordSignIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    signIn("password", { email, password, flow: "signIn" })
      .catch(() => {
        setError("无效的邮箱或密码！");
      })
      .finally(() => {
        setPending(false);
      });
  };

  const onProviderSignIn = (value: "github" | "google") => {
    setPending(true);
    signIn(value)
      .catch(() => {
        setError("第三方登录失败，请重试！");
      })
      .finally(() => {
        setPending(false);
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 p-4">
      <Card className="w-full max-w-md p-8 bg-white text-black shadow-2xl rounded-3xl">
        <CardHeader className="px-0 pt-0">
          <CardTitle className="text-3xl font-bold text-center mb-4">
            登录以继续
          </CardTitle>
        </CardHeader>
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded-md flex items-center gap-x-2 mb-4">
            <TriangleAlert className="w-5 h-5" />
            <p className="text-sm">{error}</p>
          </div>
        )}
        <CardDescription className="text-center text-gray-600 mb-4">
          使用您的邮箱或第三方服务登录
        </CardDescription>
        <CardContent className="space-y-5">
          <form onSubmit={onPasswordSignIn} className="space-y-4">
            <Input
              disabled={pending}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="邮箱"
              type="email"
              required
              className="rounded-full border-2 border-gray-300 bg-gray-100 placeholder-gray-400 text-black"
            />
            <Input
              disabled={pending}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              type="password"
              required
              className="rounded-full border-2 border-gray-300 bg-gray-100 placeholder-gray-400 text-black"
            />
            <Button
              type="submit"
              className="w-full rounded-full bg-blue-600 hover:bg-blue-700 text-white transition-transform transform hover:scale-105"
              size="lg"
              disabled={pending}
            >
              登录
            </Button>
          </form>
          <Separator className="bg-gray-300" />
          <div className="flex flex-col gap-y-3">
            <Button
              disabled={pending}
              onClick={() => onProviderSignIn("google")}
              variant="outline"
              size="lg"
              className="w-full flex items-center justify-center rounded-full bg-gray-100 text-black hover:bg-gray-200 transition-transform transform hover:scale-105"
            >
              <FcGoogle className="w-6 h-6 mr-2" />
              使用 Google 登录
            </Button>
            <Button
              disabled={pending}
              onClick={() => onProviderSignIn("github")}
              variant="outline"
              size="lg"
              className="w-full flex items-center justify-center rounded-full bg-gray-100 text-black hover:bg-gray-200 transition-transform transform hover:scale-105"
            >
              <FaGithub className="w-6 h-6 mr-2" />
              使用 Github 登录
            </Button>
          </div>
          <p className="text-center text-xs text-gray-500 mt-4">
            没有账号？{" "}
            <span
              onClick={() => setState("signUp")}
              className="text-blue-600 hover:underline cursor-pointer"
            >
              注册账号
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
