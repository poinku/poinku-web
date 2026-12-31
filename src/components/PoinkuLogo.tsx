import React from "react";

interface PoinkuLogoProps {
  size?: "sm" | "md" | "lg";
  suffix?: string;
}

const SIZE_STYLES = {
  sm: { text: "text-xl", spark: "h-[0.42em] w-[0.42em] top-[0.06em]" },
  md: { text: "text-2xl", spark: "h-[0.42em] w-[0.42em] top-[0.06em]" },
  lg: { text: "text-3xl", spark: "h-[0.42em] w-[0.42em] top-[0.06em]" },
} as const;

export default function PoinkuLogo({ size = "md", suffix }: PoinkuLogoProps) {
  const s = SIZE_STYLES[size];

  return (
    <span className="inline-flex items-baseline gap-1.5 select-none">
      <span
        className={`${s.text} inline-flex items-baseline font-black tracking-tight text-[#1E1B4B] leading-none`}
      >
        <span>po</span>
        <span className="relative inline-flex flex-col items-center">
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={`${s.spark} absolute left-1/2 -translate-x-1/2 text-[#F97316]`}
            fill="currentColor"
          >
            <path d="M12 0C12.6 6.8 17.2 11.4 24 12C17.2 12.6 12.6 17.2 12 24C11.4 17.2 6.8 12.6 0 12C6.8 11.4 11.4 6.8 12 0Z" />
          </svg>
          <span>ı</span>
        </span>
        <span>nku</span>
      </span>
      {suffix ? (
        <span className="text-sm font-medium text-slate-400">{suffix}</span>
      ) : null}
    </span>
  );
}
