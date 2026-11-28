"use client";

import { useState } from "react";
import { EXPERIENCE } from "@/data/portfolio";

export function ExperienceLedger() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <section
      id="experience"
      className="border-t border-[#CFCBC2] py-12 sm:py-16"
    >
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-mono text-[12px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase">
          02 / EXPERIENCE
        </h2>
        <span className="font-mono text-[11px] text-[#67645C]">
          Click row for CV notes
        </span>
      </div>

      <div className="divide-y divide-[#CFCBC2] border-t border-b border-[#CFCBC2]">
        {EXPERIENCE.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div key={item.id} className="group relative">
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpandedId((prev) => (prev === item.id ? null : item.id))
                }
                className={`relative flex w-full cursor-pointer flex-col gap-2 py-5 pr-4 pl-3 text-left transition-colors sm:grid sm:grid-cols-[280px_minmax(0,1fr)_auto] sm:items-start sm:gap-8 ${
                  isExpanded
                    ? "bg-[#EAE6DC]"
                    : "bg-[#F4F2EC] hover:bg-[#EAE6DC]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-3 bottom-3 left-0 w-[2px] bg-[#D9431F] transition-opacity ${
                    isExpanded
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                  }`}
                />

                <div className="pl-2">
                  <div className="text-[16px] font-semibold leading-snug text-[#141413]">
                    {item.company}
                  </div>
                  <div className="mt-0.5 font-mono text-[12px] text-[#67645C]">
                    {item.dates}
                  </div>
                </div>

                <div className="pl-2 sm:pl-0">
                  <div className="text-[15px] font-semibold leading-snug text-[#141413]">
                    {item.role}
                  </div>
                  <p className="mt-1 text-[14px] leading-relaxed text-[#5C5A54]">
                    {item.summary}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden shrink-0 pt-0.5 font-mono text-[11px] text-[#67645C] group-hover:text-[#B02F0F] sm:inline"
                >
                  {isExpanded ? "[−]" : "[+]"}
                </span>
              </button>

              {isExpanded && (
                <div className="border-t border-[#CFCBC2] bg-[#EAE6DC] px-5 pt-3 pb-5 sm:pl-[316px]">
                  <ul className="space-y-2 text-[14px] leading-relaxed text-[#141413]">
                    {item.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className="font-mono text-[#B02F0F]"
                        >
                          —
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
