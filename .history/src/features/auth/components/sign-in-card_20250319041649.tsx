import { useState } from "react";
import {FcGoogle} from "react-icons/fc"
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
import { TriangleAlert } from "lucide-react"

interface SignInCardProps{
    setState:(state:SignInFlow) => void
};

export const SignInCard = ({ setState }:SignInCardProps) => {
    const { signIn } = useAuthActions();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [ pending , setPending ] = useState(false);

    const onPasswordSignIn = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setPending(true);
        signIn("password", {email, password, flow:"signIn"})
        .catch(()=>{
            setError("Invalid email or password!");
        })
        .finally(()=>{
            setPending(false);
        });
    };

    const onProviderSignIn = (value:"github" | "google") =>{
        setPending(true);
        signIn(value)
        .finally(()=>{
            setPending(false);
        })
    };

    return (
        <Card className="w-full h-full p-8 bg-white text-black shadow-2xl rounded-3xl">
            <CardHeader className="px-0 pt-0">
                <CardTitle className="text-2xl font-extrabold tracking-wide">Login to continue</CardTitle>
            </CardHeader>
            {!!error &&(
                <div className="bg-destructive/15 p-3 rounded-md flex items-center gap-x-2 text-sm text-destructive mb-6">
                    <TriangleAlert className="size-4"/>
                    <p>{error}</p>
                </div>
            )}
            <CardDescription className="text-gray-500">
                Use your email or another service to continue
            </CardDescription>
            <CardContent className="space-y-5 px-0 pb-0">
                <form onSubmit={onPasswordSignIn} className="space-y-2.5">
                    <Input
                        disabled= {pending}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        type="email"
                        required
                        className="rounded-full border-2 border-gray-300 bg-gray-100 placeholder-gray-400 text-black"
                    />
                    <Input
                        disabled={pending}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        type="password"
                        required
                        className="rounded-full border-2 border-gray-300 bg-gray-100 placeholder-gray-400 text-black"
                    />
                    <Button type="submit" className="w-full rounded-full bg-sky-600 text-white hover:bg-indigo-500 transition-transform transform hover:scale-105" size="lg" disabled={pending}>
                        Continue
                    </Button>
                </form>
                <Separator className="bg-gray-200"/>
                <div className="flex flex-col gap-y-2.5">
                    <Button
                        disabled={pending}
                        onClick={() => onProviderSignIn("google")}
                        variant="outline"
                        size="lg"
                        className="w-full rounded-full bg-gray-100 text-black hover:bg-gray-300 transition-transform transform hover:scale-105 relative"
                    >
                        <FcGoogle className="size-5 absolute top-2.5 left-2.5"/>
                        Continue with Google
                    </Button>
                    <Button
                        disabled={pending}
                        onClick={() => onProviderSignIn("github")}
                        variant="outline"
                        size="lg"
                        className="w-full rounded-full bg-gray-100 text-black hover:bg-gray-300 transition-transform transform hover:scale-105 relative"
                    >
                        <FaGithub className="size-5 absolute top-2.5 left-2.5"/>
                        Continue with Github
                    </Button>
                </div>
                <p className="text-xs text-gray-500">
                    Don't have an account? <span onClick={()=> setState("signUp")} className="text-sky-700 hover:underline cursor-pointer">Sign Up</span>
                </p>
            </CardContent>
        </Card>
    );
};
