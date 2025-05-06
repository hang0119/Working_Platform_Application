"use client";

import { UserButton } from "@/features/auth/components/user-button";


export default function Home() {
  const { data, isLoading } = use
  return (
    <div>
      <UserButton/>
    </div>
  );
};
