"use client";

import { useState } from "react";
import { getFaviconUrl } from "@/utils/favicon";

interface FaviconImageProps {
  url: string;
  className?: string;
  size?: number;
}

export function FaviconImage({ url, className, size = 16 }: FaviconImageProps) {
  const [error, setError] = useState(false);
  const faviconUrl = getFaviconUrl(url);

  if (error || !faviconUrl) {
    return (
      <div
        className={`flex items-center justify-center rounded bg-muted text-muted-foreground ${className ?? ""}`}
        style={{ width: size, height: size }}
      >
        <svg
          width={size * 0.6}
          height={size * 0.6}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M2 2h12v12H2z" />
          <path d="M5 8h6M8 5v6" />
        </svg>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={faviconUrl}
      alt=""
      width={size}
      height={size}
      className={`rounded ${className ?? ""}`}
      onError={() => setError(true)}
    />
  );
}
