"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, TriangleAlert, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthActions } from "@convex-dev/auth/react";
import { motion } from "framer-motion";

// Email validation helper
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Error message helper
const getForgotPasswordErrorMessage = (error: any, email: string): string => {
  // Client-side validation
  if (!email.trim()) {
    return "Email address is required.";
  }
  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }

  // Server-side errors
  const errorMessage = error?.message || error?.toString() || '';
  
  if (errorMessage.includes('User not found') || 
      errorMessage.includes('No account found') || 
      errorMessage.includes('email not found')) {
    return "No account found with this email address. Please check your email or create a new account.";
  }
  
  if (errorMessage.includes('Too many requests') || 
      errorMessage.includes('rate limit') || 
      errorMessage.includes('too many attempts')) {
    return "Too many reset attempts. Please wait a few minutes before trying again.";
  }
  
  if (errorMessage.includes('Email sending failed') || 
      errorMessage.includes('delivery failed')) {
    return "Unable to send reset email. Please check your email address and try again.";
  }
  
  if (errorMessage.includes('Network') || 
      errorMessage.includes('timeout') || 
      errorMessage.includes('connection')) {
    return "Network error. Please check your connection and try again.";
  }
  
  if (errorMessage.includes('Service unavailable') || 
      errorMessage.includes('server error')) {
    return "Service temporarily unavailable. Please try again in a few minutes.";
  }

  return "Unable to send reset link. Please try again.";
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const { signIn } = useAuthActions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Client-side validation
    const validationError = getForgotPasswordErrorMessage(null, email);
    if (validationError !== "Unable to send reset link. Please try again.") {
      setError(validationError);
      return;
    }

    try {
      setIsPending(true);
      await signIn("password", { 
        email, 
        flow: "resetPassword",
        redirect: {
          success: window.location.origin + "/auth",
          error: window.location.origin + "/auth/forgot-password"
        }
      });
      
      setSuccess(true);
      toast.success("Password reset link sent to your email!");
    } catch (error) {
      console.error("Reset password error:", error);
      const errorMessage = getForgotPasswordErrorMessage(error, email);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="h-full flex items-center justify-center bg-[#5c3B58]">
      <div className="w-full max-w-[420px] p-4">
        <Card className="w-full shadow-xl">
          <CardHeader className="space-y-2">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                className="mr-2"
                onClick={() => router.push("/auth")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-2xl">Reset Password</CardTitle>
            </div>
            <CardDescription>
              Enter your email address and we'll send you a link to reset your password.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!!error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 dark:bg-red-900/30 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-red-600 dark:text-red-400 mb-4 border border-red-200 dark:border-red-500/50"
              >
                <TriangleAlert className="size-4 flex-shrink-0" />
                <p>{error}</p>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg flex items-center gap-x-2.5 text-sm text-green-600 dark:text-green-400 mb-4 border border-green-200 dark:border-green-500/50"
              >
                <CheckCircle className="size-4 flex-shrink-0" />
                <p>Reset link sent! Check your email and follow the instructions.</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isPending || success}
                  required
                  className={error && error.includes('email') ? 
                    "border-red-500 dark:border-red-400 focus:border-red-500 focus:ring-red-500" : 
                    ""}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isPending || !email.trim() || success}
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {success ? "Reset Link Sent" : "Send Reset Link"}
              </Button>
            </form>

            {success && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-sm text-blue-600 dark:text-blue-400">
                <p className="font-medium">What's next?</p>
                <ul className="mt-2 space-y-1 text-xs">
                  <li>• Check your email inbox (and spam folder)</li>
                  <li>• Click the reset link in the email</li>
                  <li>• Create a new password</li>
                  <li>• Sign in with your new password</li>
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 