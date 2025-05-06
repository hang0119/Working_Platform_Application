"use client";

import { Usert}
import { useAuthActions, } from "@convex-dev/auth/react";


export default function Home() {
  const { signOut } = useAuthActions();


  return (
    <div>
      SIgnOUt
      <Button onClick={signOut}>
        SignOut
      </Button>
    </div>
  );
}
