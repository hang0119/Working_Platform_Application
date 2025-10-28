import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

export const useCheckUserExists = (email: string) => {
  return useQuery(api.users.checkUserExists, { email });
}; 