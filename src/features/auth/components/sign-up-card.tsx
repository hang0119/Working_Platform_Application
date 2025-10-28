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
import { TriangleAlert, UserPlus2Icon, Loader2, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import { useCheckUserExists } from "../api/use-check-user-exists";

interface SignUpCardProps {
  setState: (state: SignInFlow) => void;
}

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidName = (name: string): boolean => {
  return name.trim().length >= 2;
};

const validateSignUpInput = (name: string, email: string, password: string, confirmPassword: string): string | null => {
  if (!name.trim()) {
    return "Please enter your full name.";
  }
  if (!isValidName(name)) {
    return "Your name must be at least 2 characters long.";
  }
  if (!email.trim()) {
    return "Please enter your email address.";
  }
  if (!isValidEmail(email)) {
    return "Please enter a valid email address (example: user@company.com).";
  }
  if (!password.trim()) {
    return "Please enter a password.";
  }
  if (password.length < 6) {
    return "Your password must be at least 6 characters long.";
  }
  if (!confirmPassword.trim()) {
    return "Please confirm your password.";
  }
  if (password !== confirmPassword) {
    return "Your passwords do not match. Please make sure both passwords are the same.";
  }
  return null;
};

export const SignUpCard = ({ setState }: SignUpCardProps) => {
  const { signIn } = useAuthActions();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const userExistsQuery = useCheckUserExists(isValidEmail(email) ? email.trim() : "");

  const onPasswordSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    
    // Validate user input first
    const validationError = validateSignUpInput(name, email, password, confirmPassword);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (userExistsQuery?.exists === true) {
      setError("An account with this email address already exists. Please sign in instead.");
      return;
    }
    
    setPending(true);
    
    try {
      await signIn("password", { 
        name: name.trim(), 
        email: email.trim(), 
        password: password.trim(), 
        flow: "signUp" 
      });
    } catch (err) {
      console.error("Sign up error:", err);
      
      const errorMsg = (err as any)?.message || (err as any)?.toString() || '';
      
      if (errorMsg.includes('Password must be at least 6 characters')) {
        setError("Your password must be at least 6 characters long.");
      } else if (errorMsg.toLowerCase().includes('email already') || 
                 errorMsg.toLowerCase().includes('user already exists')) {
        setError("An account with this email address already exists. Please sign in instead.");
      } else {
        setError("Unable to create account. Please check your information and try again.");
      }
    } finally {
      setPending(false);
    }
  };

  const onProviderSignUp = (value: "github" | "google") => {
    setPending(true);
    setError("");
    signIn(value)
      .catch((err) => {
        console.error("Provider sign-up error:", err);
        setError(`Failed to sign up with ${value}. Please try again.`);
      })
      .finally(() => {
        setPending(false);
      });
  };

  return (
    <div id="login-page"> 
      <Card className="max-w-md w-full min-h-[620px] p-6 sm:p-8 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-2xl rounded-2xl border dark:border-slate-700">
        <CardHeader className="px-0 pt-0 pb-6 text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="mx-auto mb-4 w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center ring-4 ring-purple-200 dark:ring-purple-500/30"
          >
            <UserPlus2Icon className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </motion.div>
          <CardTitle className="text-2xl sm:text-3xl font-extrabold tracking-tight text-purple-700 dark:text-purple-300">
            Create Your Account
          </CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400 pt-1.5 text-sm">
            Join our community! Fill in your details below.
          </CardDescription>
        </CardHeader>

        {!!error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-100 dark:bg-red-500/20 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-red-700 dark:text-red-300 mb-6 border border-red-300 dark:border-red-500/50 shadow-sm"
          >
            <TriangleAlert className="size-5 flex-shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        {/* Show email availability hint when valid email is entered */}
        {isValidEmail(email) && userExistsQuery?.exists === true && !error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-yellow-700 dark:text-yellow-300 mb-6 border border-yellow-300 dark:border-yellow-500/50 shadow-sm"
          >
            <TriangleAlert className="size-5 flex-shrink-0" />
            <p>This email is already registered. You can <span 
              onClick={() => setState("signIn")} 
              className="font-semibold underline cursor-pointer hover:text-yellow-800 dark:hover:text-yellow-200"
            >sign in instead</span>.</p>
          </motion.div>
        )}

        {isValidEmail(email) && userExistsQuery?.exists === false && !error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-green-700 dark:text-green-300 mb-6 border border-green-300 dark:border-green-500/50 shadow-sm"
          >
            <div className="size-5 flex-shrink-0 rounded-full bg-green-500 flex items-center justify-center">
              <div className="size-2 bg-white rounded-full"></div>
            </div>
            <p>This email is available for registration.</p>
          </motion.div>
        )}

        <CardContent className="space-y-5 px-0 pb-0">
          <form onSubmit={onPasswordSignUp} className="space-y-3.5">
            <Input
              disabled={pending}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              required
              className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/80 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400 transition-colors"
            />
            <Input
              disabled={pending}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              type="email"
              required
              className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/80 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400 transition-colors"
            />
            <div className="relative">
              <Input
                disabled={pending}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min. 6 characters)"
                type={showPassword ? "text" : "password"}
                required
                className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/80 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400 transition-colors pr-12"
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
            <div className="relative">
              <Input
                disabled={pending}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                type={showConfirmPassword ? "text" : "password"}
                required
                className="h-11 rounded-md border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/80 placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-slate-50 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:focus:border-purple-400 dark:focus:ring-purple-400 transition-colors pr-12"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                disabled={pending}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <Button
              type="submit"
              className="w-full rounded-md bg-purple-600 text-base text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-lg focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 dark:focus:ring-offset-slate-800 font-semibold py-3"
              size="lg"
              disabled={pending || !name.trim() || !email.trim() || !password || !confirmPassword || userExistsQuery?.exists === true}
            >
              {pending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
              Create Account
            </Button>
          </form>

          <div className="relative my-5">
            <Separator className="bg-slate-200 dark:border-slate-700" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-800 px-2.5 text-xs text-slate-400 dark:text-slate-500">
              OR
            </span>
          </div>

          <div className="flex flex-col gap-y-3">
            <Button
              disabled={pending}
              onClick={() => onProviderSignUp("google")}
              variant="outline"
              size="lg"
              className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md relative justify-start pl-12 group h-11 font-medium"
            >
              <FcGoogle className="size-5 absolute top-1/2 left-4 transform -translate-y-1/2 transition-transform group-hover:scale-110" />
              Sign up with Google
            </Button>
            <Button
              disabled={pending}
              onClick={() => onProviderSignUp("github")}
              variant="outline"
              size="lg"
              className="w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700/50 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-sm hover:shadow-md relative justify-start pl-12 group h-11 font-medium"
            >
              <FaGithub className="size-5 absolute top-1/2 left-4 transform -translate-y-1/2 text-slate-800 dark:text-slate-100 transition-transform group-hover:scale-110" />
              Sign up with Github
            </Button>
          </div>

          <p className="text-sm text-slate-500 dark:text-slate-400 text-center pt-3">
            Already have an account?{" "}
            <span
              onClick={() => setState("signIn")}
              className="font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              Sign In
            </span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
