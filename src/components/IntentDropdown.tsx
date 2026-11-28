"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/data/portfolio";

interface DropdownOption {
  label: string;
  meta: string;
  href: string;
  external?: boolean;
}

const OPTIONS: DropdownOption[] = [
  {
    label: "Review selected projects",
    meta: "01 / Projects (3)",
    href: "#projects",
  },
  {
    label: "Inspect work experience",
    meta: "02 / Experience (4)",
    href: "#experience",
  },
  {
    label: "Browse GitHub & code",
    meta: "github.com/npc-chris ↗",
    href: PROFILE.githubUrl,
    external: true,
  },
  {
    label: "Email Chris directly",
    meta: PROFILE.email,
    href: `mailto:${PROFILE.email}`,
  },
  {
    label: "Open LinkedIn profile",
    meta: "linkedin.com/in/chris-udonsi ↗",
    href: PROFILE.linkedinUrl,
    external: true,
  },
];

export function IntentDropdown() {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerOutside = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedIdx((prev) => (prev + 1) % OPTIONS.length);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedIdx((prev) => (prev - 1 + OPTIONS.length) % OPTIONS.length);
      }
    };
    window.addEventListener("pointerdown", handlePointerOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("pointerdown", handlePointerOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleOptionSelect = (opt: DropdownOption) => {
    setOpen(false);
    if (!opt.external && opt.href.startsWith("#")) {
      const target = document.getElementById(opt.href.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    if (opt.external) {
      window.open(opt.href, "_blank", "noopener,noreferrer");
    } else {
      window.location.href = opt.href;
    }
  };

  return (
    <div ref={containerRef} className="relative flex flex-wrap items-center gap-3">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onPointerDown={(e) => {
          if (e.button === 0) {
            e.preventDefault();
            setOpen((prev) => !prev);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) {
            setOpen((prev) => !prev);
          }
        }}
        className={`flex min-h-[44px] min-w-[164px] cursor-pointer items-center justify-between gap-4 border px-4 py-2.5 font-mono text-[12px] font-medium transition-colors active:translate-y-px ${
          open
            ? "border-2 border-[#D9431F] bg-[#141413] text-[#F4F2EC]"
            : "border border-[#141413] bg-[#141413] text-[#F4F2EC] hover:bg-[#222220]"
        }`}
      >
        <span>I want to...</span>
        <span className="text-[10px]" aria-hidden="true">
          {open ? "▲" : "▾"}
        </span>
      </button>

      <a
        href={PROFILE.cvUrl}
        download={PROFILE.cvFilename}
        className="flex min-h-[44px] items-center justify-center border border-[#141413] bg-[#F4F2EC] px-4 py-2.5 font-mono text-[12px] font-medium text-[#141413] transition-colors hover:bg-[#EAE6DC] active:translate-y-px"
      >
        Download CV (PDF)
      </a>

      {open && (
        <div
          role="menu"
          aria-label="Quick navigation actions"
          className="absolute top-[50px] left-0 z-40 w-full min-w-[310px] max-w-[436px] border border-[#141413] bg-[#F4F2EC]"
        >
          {OPTIONS.map((opt, idx) => {
            const active = idx === highlightedIdx;
            return (
              <button
                key={opt.label}
                type="button"
                role="menuitem"
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => handleOptionSelect(opt)}
                className={`relative flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 border-b border-[#CFCBC2] px-4 py-2.5 text-left transition-colors last:border-b-0 ${
                  active ? "bg-[#EAE6DC]" : "bg-[#F4F2EC]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 bottom-1.5 left-1 w-[2px] bg-[#D9431F]"
                  />
                )}
                <span
                  className={`pl-1.5 text-[14px] ${
                    active ? "font-medium text-[#141413]" : "text-[#141413]"
                  }`}
                >
                  {opt.label}
                </span>
                <span
                  className={`shrink-0 font-mono text-[11px] ${
                    active ? "text-[#B02F0F]" : "text-[#67645C]"
                  }`}
                >
                  {opt.meta}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
