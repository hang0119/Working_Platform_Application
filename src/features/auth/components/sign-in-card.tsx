"use client";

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
import { TriangleAlert, LogInIcon, Loader2, Eye, EyeOff } from "lucide-react"; 
import { motion } from "framer-motion";
import Link from "next/link";
import { useCheckUserExists } from "../api/use-check-user-exists";

interface SignInCardProps {
  setState: (state: SignInFlow) => void;
}

// Email validation helper
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Input validation helper
const validateInput = (email: string, password: string): string | null => {
  if (!email.trim()) {
    return "Please enter your email address.";
  }
  if (!isValidEmail(email)) {
    return "Please enter a valid email address (example: user@company.com).";
  }
  if (!password.trim()) {
    return "Please enter your password.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  return null;
};

export const SignInCard = ({ setState }: SignInCardProps) => {
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  // Check if user exists - but only when email is valid
  const userExistsQuery = useCheckUserExists(isValidEmail(email) ? email.trim() : "");

  const onPasswordSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    // Validate user input first
    const validationError = validateInput(email, password);
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setPending(true);
    
    try {
      await signIn("password", { 
        email: email.trim(), 
        password: password.trim(), 
        flow: "signIn"
      });
    } catch (err) {
      console.error("Sign in error:", err);
      
      if (userExistsQuery?.exists === false) {
        setError("This email address is not registered. Please check your email or sign up for a new account.");
      } else if (userExistsQuery?.exists === true) {
        setError("Incorrect password. Please try again.");
      } else {
        setError("Login failed. Please check your email address and password.");
      }
    } finally {
      setPending(false);
    }
  };

  const onProviderSignIn = (value: "github" | "google") => {
    setPending(true);
    setError("");
    signIn(value)
      .catch((err) => {
        console.error("Provider sign-in error:", err);
        setError(`Failed to sign in with ${value}. Please try again.`);
      })
      .finally(() => {
        setPending(false);
      });
  };

  return (
    <div id="login-page"> 
      <Card className="max-w-md w-full min-h-[520px] p-6 sm:p-8 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xl rounded-2xl border dark:border-slate-700">
        <CardHeader className="px-0 pt-0 pb-6 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="mx-auto mb-4 w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center"
          >
            <LogInIcon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </motion.div>
          <CardTitle className="text-2xl sm:text-3xl font-extrabold tracking-tight text-purple-700 dark:text-purple-300">
            Welcome Back!
          </CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400 pt-1 text-sm">
            Sign in to access your workspace.
          </CardDescription>
        </CardHeader>

        {!!error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-red-600 dark:text-red-400 mb-6 border border-red-200 dark:border-red-500/50"
          >
            <TriangleAlert className="size-5 flex-shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <CardContent className="space-y-5 px-0 pb-0">
          <form onSubmit={onPasswordSignIn} className="space-y-4">
            <Input
              disabled={pending}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              type="email"
              required
              className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400"
            />
            <div className="relative">
              <Input
                disabled={pending}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                type={showPassword ? "text" : "password"}
                required
                className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400 pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                disabled={pending}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          
            <Button
              type="submit"
              className="w-full rounded-md bg-purple-600 text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-lg focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800 font-semibold"
              size="lg"
              disabled={pending}
            >
              {pending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              Continue with Email
            </Button>
          </form>

          <div className="relative my-6">
            <Separator className="bg-slate-200 dark:border-slate-700" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 px-2 text-xs text-slate-400 dark:text-slate-500">
              OR
            </span>
          </div>

          <div className="flex flex-col gap-y-3">
            <Button
              disabled={pending}
              onClick={() => onProviderSignIn("google")}
              variant="outline"
              size="lg"
              className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md relative justify-start pl-12 group"
            >
              <FcGoogle className="size-5 absolute top-1/2 left-4 transform -translate-y-1/2 transition-transform group-hover:scale-110" />
              Continue with Google
            </Button>
            <Button
              disabled={pending}
              onClick={() => onProviderSignIn("github")}
              variant="outline"
              size="lg"
              className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md relative justify-start pl-12 group"
            >
              <FaGithub className="size-5 absolute top-1/2 left-4 transform -translate-y-1/2 text-slate-800 dark:text-slate-100 transition-transform group-hover:scale-110" />
              Continue with Github
            </Button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 text-center pt-4">
            Don&apos;t have an account?{" "}
            <span
              onClick={() => setState("signUp")}
              className="font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              Sign Up
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};