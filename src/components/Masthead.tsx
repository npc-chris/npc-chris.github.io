"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROFILE } from "@/data/portfolio";

const NAV_ITEMS = [
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Education", href: "/#education" },
  { label: "Contact", href: "/#contact" },
];

function formatLagosTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "16:07";
  }
}

export function Masthead() {
  const [lagosTime, setLagosTime] = useState<string>("16:07");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateClock = () => setLagosTime(formatLagosTime(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#141413] bg-[#F4F2EC]">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:h-16 sm:px-10 lg:px-14">
        <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#141413] uppercase sm:text-[12px]">
          <Link href="/" className="hover:text-[#B02F0F]">
            CHRIS UDONSI
          </Link>
          <span className="text-[#67645C]" aria-hidden="true">
            ·
          </span>
          <span className="hidden text-[#67645C] tabular-nums sm:inline">
            LAGOS {lagosTime} WAT
          </span>
          <span className="text-[#67645C] sm:hidden">WAT</span>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 sm:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-2 font-mono text-[12px] tracking-[0.04em] text-[#5C5A54] transition-colors hover:text-[#141413]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          onPointerDown={(e) => {
            if (e.button === 0) {
              e.preventDefault();
              setMobileMenuOpen((prev) => !prev);
            }
          }}
          onClick={(e) => {
            if (e.detail === 0) {
              setMobileMenuOpen((prev) => !prev);
            }
          }}
          className="flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-[12px] text-[#141413] sm:hidden"
        >
          <span>Menu</span>
          <span className="text-[10px]" aria-hidden="true">
            {mobileMenuOpen ? "▲" : "▾"}
          </span>
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#141413] bg-[#F4F2EC] sm:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#CFCBC2]">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center justify-between px-4 font-mono text-[12px] text-[#141413] hover:bg-[#EAE6DC]"
              >
                <span>{item.label}</span>
                <span className="text-[#67645C]" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
            <a
              href={PROFILE.cvUrl}
              download={PROFILE.cvFilename}
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[48px] items-center justify-between bg-[#EAE6DC] px-4 font-mono text-[12px] font-medium text-[#B02F0F]"
            >
              <span>Download CV (PDF)</span>
              <span aria-hidden="true">↓</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
