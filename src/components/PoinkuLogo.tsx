import React from "react";

interface PoinkuLogoProps {
  size?: "sm" | "md" | "lg";
  suffix?: string;
}

const SIZE_HEIGHTS = {
  sm: "h-7",
  md: "h-8",
  lg: "h-11",
} as const;

export default function PoinkuLogo({ size = "md", suffix }: PoinkuLogoProps) {
  return (
    <span className="inline-flex items-baseline gap-2 select-none">
      <img
        src="/poinku-wordmark-trim.png"
        alt="poinku"
        className={`${SIZE_HEIGHTS[size]} w-auto object-contain`}
      />
      {suffix ? (
        <span className="text-sm font-medium text-slate-400">{suffix}</span>
      ) : null}
    </span>
  );
}
