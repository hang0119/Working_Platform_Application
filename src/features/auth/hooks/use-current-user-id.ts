import { useCurrentUser } from "../api/use-current-user";
 
export function useCurrentUserId(): string | undefined {
  const { data: user } = useCurrentUser();
  return user?._id;
} 