"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ProjectRecord } from "@/data/portfolio";
import { AsciiModelStage } from "./AsciiModelStage";

interface ProjectDrawerProps {
  project: ProjectRecord | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-drawer-in flex h-full w-full max-w-[740px] flex-col border-l border-[#141413] bg-[#F4F2EC] text-[#141413]"
      >
        {/* Top bar */}
        <div className="flex min-h-[60px] flex-wrap items-center justify-between gap-3 border-b border-[#141413] px-4 py-3 sm:px-8">
          <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase">
            PROJECT {project.code} · {project.dates}
          </span>

          <div className="flex items-center gap-2.5">
            <Link
              href={`/projects/${project.slug}`}
              onClick={onClose}
              className="flex min-h-[38px] items-center border border-[#141413] bg-[#F4F2EC] px-3 font-mono text-[11px] text-[#141413] transition-colors hover:bg-[#EAE6DC]"
            >
              Open full page ↗
            </Link>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="flex min-h-[38px] cursor-pointer items-center border border-[#141413] bg-[#F4F2EC] px-3 font-mono text-[11px] text-[#141413] transition-colors hover:bg-[#EAE6DC]"
            >
              Close [Esc]
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <h2
            id="drawer-project-title"
            className="text-[28px] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[34px]"
          >
            {project.title}
          </h2>

          {/* Specimen */}
          <div className="mt-6 border-y border-[#CFCBC2] py-5">
            {project.homeVisual.kind === "model" ? (
              <AsciiModelStage
                modelId={project.homeVisual.modelId}
                caption={project.homeVisual.caption}
                minHeightClass="h-[240px] sm:h-[280px]"
              />
            ) : (
              <div className="grid grid-cols-1 divide-y divide-[#CFCBC2] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {project.homeVisual.plates.map((plate) => (
                  <figure
                    key={plate.id}
                    className="flex flex-col py-2 first:pt-0 last:pb-0 sm:px-4 sm:py-0 sm:first:pl-0 sm:last:pr-0"
                  >
                    <div className="flex h-[180px] items-center justify-center bg-[#F4F2EC]">
                      <img
                        src={plate.src}
                        alt={plate.alt}
                        className="pixel-plate max-h-[168px] w-full object-contain"
                      />
                    </div>
                    <figcaption className="mt-2 font-mono text-[11px] text-[#67645C]">
                      {plate.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>

          {/* Summary & Engineering sections */}
          <div className="mt-6 space-y-6">
            <div>
              <h3 className="text-[16px] font-semibold text-[#141413]">
                Summary
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#5C5A54]">
                {project.drawerSummary}
              </p>
            </div>

            {project.drawerSections.map((sec) => (
              <div key={sec.heading}>
                <h3 className="text-[16px] font-semibold text-[#141413]">
                  {sec.heading}
                </h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#5C5A54]">
                  {sec.body}
                </p>
              </div>
            ))}

            <div className="border-t border-[#CFCBC2] pt-4">
              <div className="font-mono text-[11px] text-[#67645C]">
                {project.stack}
              </div>
              {project.externalLinks.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-4">
                  {project.externalLinks.map((ext) => (
                    <a
                      key={ext.label}
                      href={ext.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[12px] font-medium text-[#B02F0F] underline decoration-[#B02F0F]/50 underline-offset-4 hover:text-[#141413]"
                    >
                      {ext.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
