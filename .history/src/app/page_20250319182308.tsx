"use client";

import { UserButton } from "@/features/auth/components/user-button";
import { useGetWorkSpaces } from "@/features/workspaces/api/use-get-workspaces";


export default function Home() {
  const { data, isLoading } = useGetWorkSpaces();
  const workspaceId = useMemo(()=>data?.[0]?._id, [data]);

  return (
    
    <div>
      <UserButton/>
    </div>
  );
};
