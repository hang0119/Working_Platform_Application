"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TriangleAlert, CheckCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Validation helpers
const isValidCode = (code: string): boolean => {
  return code.trim().length >= 4; // Assuming verification codes are at least 4 characters
};

const isValidPassword = (password: string): boolean => {
  return password.length >= 8;
};

const hasUppercase = (password: string): boolean => {
  return /[A-Z]/.test(password);
};

const hasLowercase = (password: string): boolean => {
  return /[a-z]/.test(password);
};

const hasNumber = (password: string): boolean => {
  return /[0-9]/.test(password);
};

// Error message helper
const getResetPasswordErrorMessage = (error: any, code: string, email: string, newPassword: string, confirmPassword: string): string => {
  // Client-side validation
  if (!code.trim()) {
    return "Verification code is required.";
  }
  if (!isValidCode(code)) {
    return "Please enter a valid verification code.";
  }
  if (!email.trim()) {
    return "Email address is missing. Please try the reset process again.";
  }
  if (!newPassword.trim()) {
    return "New password is required.";
  }
  if (!isValidPassword(newPassword)) {
    return "Password must be at least 8 characters long.";
  }
  if (!hasUppercase(newPassword)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!hasLowercase(newPassword)) {
    return "Password must contain at least one lowercase letter.";
  }
  if (!hasNumber(newPassword)) {
    return "Password must contain at least one number.";
  }
  if (!confirmPassword.trim()) {
    return "Please confirm your new password.";
  }
  if (newPassword !== confirmPassword) {
    return "Passwords do not match. Please ensure both passwords are identical.";
  }

  // Server-side errors
  const errorMessage = error?.message || error?.toString() || '';
  
  if (errorMessage.includes('Invalid code') || 
      errorMessage.includes('verification code') || 
      errorMessage.includes('code expired')) {
    return "Invalid or expired verification code. Please request a new reset link.";
  }
  
  if (errorMessage.includes('Code not found') || 
      errorMessage.includes('reset token')) {
    return "Verification code not found. Please request a new reset link.";
  }
  
  if (errorMessage.includes('Password too weak') || 
      errorMessage.includes('password strength')) {
    return "Password is too weak. Please use a stronger password with uppercase, lowercase, and numbers.";
  }
  
  if (errorMessage.includes('Email not found') || 
      errorMessage.includes('User not found')) {
    return "No account found with this email address. Please check your email or create a new account.";
  }
  
  if (errorMessage.includes('Too many attempts') || 
      errorMessage.includes('rate limit')) {
    return "Too many reset attempts. Please wait a few minutes before trying again.";
  }
  
  if (errorMessage.includes('Network') || 
      errorMessage.includes('timeout') || 
      errorMessage.includes('connection')) {
    return "Network error. Please check your connection and try again.";
  }
  
  if (errorMessage.includes('Server error') || 
      errorMessage.includes('internal error')) {
    return "Server error. Please try again in a few moments.";
  }

  return "Unable to reset password. Please check your information and try again.";
};

export default function ResetPasswordPage() {
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const searchParams = useSearchParams();
  const { signIn } = useAuthActions();
  const router = useRouter();
  const email = searchParams.get("email") || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    // Client-side validation
    const validationError = getResetPasswordErrorMessage(null, code, email, newPassword, confirmPassword);
    if (validationError !== "Unable to reset password. Please check your information and try again.") {
      setError(validationError);
      return;
    }

    try {
      setIsResetting(true);
      
      await signIn("password", {
        flow: "reset-verification",
        code,
        email,
        newPassword,
      });

      setSuccess(true);
      toast.success("Password reset successfully!");
      
      // Redirect after a short delay
      setTimeout(() => {
        router.push("/auth");
      }, 2000);
    } catch (error) {
      console.error("Password reset error:", error);
      const errorMessage = getResetPasswordErrorMessage(error, code, email, newPassword, confirmPassword);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsResetting(false);
    }
  };

  // Real-time validation feedback
  const getFieldError = (field: string) => {
    if (!error) return null;
    
    if (field === 'code' && (error.includes('code') || error.includes('verification'))) return error;
    if (field === 'password' && error.includes('password')) return error;
    if (field === 'confirmPassword' && error.includes('match')) return error;
    
    return null;
  };

  // Password strength indicators
  const getPasswordRequirements = () => {
    const requirements = [
      { text: "At least 8 characters", met: newPassword.length >= 8 },
      { text: "One uppercase letter", met: hasUppercase(newPassword) },
      { text: "One lowercase letter", met: hasLowercase(newPassword) },
      { text: "One number", met: hasNumber(newPassword) },
    ];
    
    return requirements;
  };

  return (
    <div className="h-full flex items-center justify-center bg-[#5c3B58]">
      <div className="w-full max-w-md p-6">
        <Card className="w-full shadow-xl">
          <CardHeader className="space-y-2">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                className="mr-2"
                onClick={() => router.push("/auth/forgot-password")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <CardTitle className="text-2xl">Reset Your Password</CardTitle>
            </div>
            <CardDescription>
              Enter the verification code sent to your email and create a new password.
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
                <p>Password reset successfully! Redirecting to sign in...</p>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Verification Code</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter verification code"
                  required
                  disabled={isResetting || success}
                  className={cn(
                    getFieldError('code') && "border-red-500 dark:border-red-400 focus:border-red-500 focus:ring-red-500"
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  required
                  disabled={isResetting || success}
                  className={cn(
                    getFieldError('password') && "border-red-500 dark:border-red-400 focus:border-red-500 focus:ring-red-500"
                  )}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  required
                  disabled={isResetting || success}
                  className={cn(
                    getFieldError('confirmPassword') && "border-red-500 dark:border-red-400 focus:border-red-500 focus:ring-red-500"
                  )}
                />
              </div>

              {newPassword && (
                <div className="space-y-2 text-xs">
                  <p className="font-medium text-slate-700 dark:text-slate-300">Password Requirements:</p>
                  <ul className="space-y-1">
                    {getPasswordRequirements().map((req, index) => (
                      <li key={index} className={cn(
                        "flex items-center gap-x-2",
                        req.met ? "text-green-600 dark:text-green-400" : "text-slate-500 dark:text-slate-400"
                      )}>
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          req.met ? "bg-green-500" : "bg-slate-300 dark:bg-slate-600"
                        )} />
                        {req.text}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isResetting || success || !code || !newPassword || !confirmPassword}
              >
                {isResetting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {success ? "Password Reset!" : "Reset Password"}
              </Button>
            </form>

            {success && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-sm text-blue-600 dark:text-blue-400">
                <p className="font-medium">Success!</p>
                <p className="mt-1 text-xs">Your password has been reset. You will be redirected to the sign-in page shortly.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 