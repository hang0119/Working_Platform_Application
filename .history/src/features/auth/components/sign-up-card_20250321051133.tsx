import {FcGoogle} from "react-icons/fc"
import { FaGithub } from "react-icons/fa";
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
import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useAuthActions } from "@convex-dev/auth/react";

interface SignUpCardProps{
    setState:(state:SignInFlow) => void
};

export const SignUpCard = ({ setState }:SignUpCardProps) => {
    const {signIn} = useAuthActions();
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const onPasswordSignUp = (e: React.FormEvent<HTMLFormElement>)=>{
        e.preventDefault();
        if(password !== confirmPassword){
            setError("Password do not match!")
            return
        }
        setPending(true);
        signIn("password",{name,email,password,flow:"signUp"})
        .catch(()=> {
            setError("s\Something went wrong!");
        })
        .finally(()=>{
            setPending(false);
        })
    };

    const onProviderSignUp = (value: "github" | "google") => {
        setPending(true);
        signIn(value)
          .finally(() => {
            setPending(false);
          });
      };
    

    return (
        <div id="login-page">
        <Card className="w-full h-full p-8 bg-white text-black shadow-2xl rounded-3xl">
            <CardHeader className="px-0 pt-0">
                <CardTitle className="text-2xl font-extrabold tracking-wide">Sign up to continue</CardTitle>
            </CardHeader>
            {!!error && (
                <div className="bg-destructive/15 p-3 rounded-md flex items-center gap-x-2 text-sm text-destructive mb-6">
                <TriangleAlert className="size-4" />
                    <p>{error}</p>
                </div>
            )}
            <CardDescription className="text-gray-600">
                Use your email or another service to continue
            </CardDescription>
            <CardContent className="space-y-5 px-0 pb-0">
                <form onSubmit={onPasswordSignUp} className="space-y-2.5">
                <Input
                        disabled={pending}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name"
                        required
                        className="rounded-lg border border-gray-300 bg-gray-50 placeholder-gray-400 text-black"
                    />
                    <Input
                        disabled={pending}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                        type="email"
                        required
                        className="rounded-lg border border-gray-300 bg-gray-50 placeholder-gray-400 text-black"
                    />
                    <Input
                        disabled={pending}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        type="password"
                        required
                        className="rounded-lg border border-gray-300 bg-gray-50 placeholder-gray-400 text-black"
                    />
                    <Input
                        disabled={pending}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm Password"
                        type="password"
                        required
                        className="rounded-lg border border-gray-300 bg-gray-50 placeholder-gray-400 text-black"
                    />
                    <Button type="submit" className="w-full rounded-lg bg-sky-600 text-white hover:bg-indigo-500 transition-transform transform hover:scale-105" size="lg" disabled={pending}>
                        Continue
                    </Button>
                </form>
                <Separator className="bg-gray-300"/>
                <div className="flex flex-col gap-y-2.5">
                    <Button
                        disabled={pending}
                        onClick={()=>{onProviderSignUp("google")}}
                        variant="outline"
                        size="lg"
                        className="w-full rounded-lg bg-gray-100 text-black hover:bg-gray-200 transition-transform transform hover:scale-105 relative"
                    >
                        <FcGoogle className="size-5 absolute top-2.5 left-2.5"/>
                        Continue with Google
                    </Button>
                    <Button
                        disabled={pending}
                        onClick={()=>{onProviderSignUp("github")}}
                        variant="outline"
                        size="lg"
                        className="w-full rounded-lg bg-gray-100 text-black hover:bg-gray-200 transition-transform transform hover:scale-105 relative"
                    >
                        <FaGithub className="size-5 absolute top-2.5 left-2.5"/>
                        Continue with Github
                    </Button>
                </div>
                <p className="text-xs text-gray-600">
                    Already have an account? <span onClick={()=> setState("signIn")} className="text-sky-600 hover:underline cursor-pointer">Sign In</span>
                </p>
            </CardContent>
        </Card>
        </div>
    );
};
