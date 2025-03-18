"use client";

import { Button } from "@/components/ui/button";
import { useAuthActions, useAuthToken } from "@convex-dev/auth/react";


export default function Home() {
  const { signOut } = useAuthActions();
  const token = useAuthToken(); 


  return (
    <div>
      {token ? "Logged IN!" : "Not logged in!"}
      <Button onClick={signOut}>
        SignOut
      </Button>
    </div>
  );
}
