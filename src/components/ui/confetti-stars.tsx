"use client";

import { useEffect, useState } from "react";

export default function ConfettiStars({ trigger }: { trigger: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (trigger) {
      setShow(true);
      const timeout = setTimeout(() => setShow(false), 2000); // 2 秒后自动关闭
      return () => clearTimeout(timeout);
    }
  }, [trigger]);

  if (!show) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 animate-star-explode"></div>
    </div>
  );
}
