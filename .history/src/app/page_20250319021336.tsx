"use client"

import { useAuthActions } from "@convex-dev/auth/react"

export default function Home() {
  const {} =useAuthActions()
  return(
    <div>
      Logged IN!
    </div>
  )
}
