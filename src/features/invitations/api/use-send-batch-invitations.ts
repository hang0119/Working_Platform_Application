import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useCallback, useMemo, useState } from "react";

type InvitationData = {
  email: string;
  role: "admin" | "member";
  message?: string;
};

type RequestType = {
  workspaceId: string;
  invitations: InvitationData[];
};

type InvitationResult = {
  email: string;
  success: boolean;
  invitationId?: string;
  inviteToken?: string;
  inviteLink?: string;
  error?: string;
};

type ResponseType = InvitationResult[] | null;

type Options = {
  onSuccess?: (data: ResponseType) => void;
  onError?: (error: Error) => void;
  onSettled?: () => void;
  throwError?: boolean;
};

export const useSendBatchInvitations = () => {
  const [data, setData] = useState<ResponseType>(null);
  const [error, setError] = useState<Error | null>(null);
  const [status, setStatus] = useState<"success" | "error" | "settled" | "pending" | null>(null);

  const isPending = useMemo(() => status === "pending", [status]);
  const isSuccess = useMemo(() => status === "success", [status]);
  const isError = useMemo(() => status === "error", [status]);
  const isSettled = useMemo(() => status === "settled", [status]);

  const mutation = useMutation(api.invitations.sendBatchInvitations);

  const mutate = useCallback(async (values: RequestType, options?: Options) => {
    try {
      setData(null);
      setError(null);
      setStatus("pending");

      const response = await mutation(values);
      setData(response);
      setStatus("success");
      options?.onSuccess?.(response);
      return response;
    } catch (error) {
      const errorObj = error as Error;
      setError(errorObj);
      setStatus("error");
      options?.onError?.(errorObj);
      if (options?.throwError) {
        throw error;
      }
    } finally {
      setStatus("settled");
      options?.onSettled?.();
    }
  }, [mutation]);

  return {
    mutate,
    data,
    error,
    isPending,
    isSuccess,
    isError,
    isSettled,
  };
}; 