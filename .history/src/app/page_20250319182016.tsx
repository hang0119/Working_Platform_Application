"use client";

import { UserButton } from "@/features/auth/components/user-button";
import { useGetWorkSpaces } from "@/features/workspaces/api/use-get-workspaces";


export default function Home() {
  const { data, isLoading } = useGetWorkSpaces();
  
  return (
    <div>
      <UserButton/>
    </div>
  );
};
