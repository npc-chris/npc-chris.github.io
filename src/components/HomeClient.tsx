"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CERTIFICATIONS,
  ModelId,
  PLATES,
  PROFILE,
  PROJECTS,
  ProjectRecord,
  SHOP_PLATES,
  SKILLS,
} from "@/data/portfolio";
import { AsciiModelStage } from "./AsciiModelStage";
import { ContactSection } from "./ContactSection";
import { ExperienceLedger } from "./ExperienceLedger";
import { IntentDropdown } from "./IntentDropdown";
import { Masthead } from "./Masthead";
import { ProjectDrawer } from "./ProjectDrawer";

export function HomeClient() {
  const [heroModelId, setHeroModelId] = useState<ModelId>("gearbox-assy");
  const [activeDrawerProject, setActiveDrawerProject] =
    useState<ProjectRecord | null>(null);

  return (
    <div className="min-h-screen bg-[#F4F2EC] text-[#141413]">
      <Masthead />

      <main className="mx-auto max-w-[1440px] px-4 sm:px-10 lg:px-14">
        {/* HERO */}
        <section className="grid grid-cols-1 gap-8 py-9 sm:py-14 lg:grid-cols-[minmax(0,1fr)_560px] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase sm:text-[12px]">
              <span className="sm:hidden">{PROFILE.eyebrowMobile}</span>
              <span className="hidden sm:inline">{PROFILE.eyebrow}</span>
            </p>

            <h1 className="mt-4 text-[32px] leading-[1.18] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[52px] sm:leading-[1.1] lg:text-[58px] lg:leading-[64px]">
              {PROFILE.headline}
            </h1>

            <p className="mt-5 max-w-[600px] text-[15px] leading-[1.6] text-[#5C5A54] sm:text-[16px]">
              <span className="sm:hidden">{PROFILE.bioMobile}</span>
              <span className="hidden sm:inline">{PROFILE.bio}</span>
            </p>

            <div className="mt-7">
              <IntentDropdown />
            </div>

            <div className="mt-6 hidden flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-[#67645C] sm:flex">
              <a
                href={`mailto:${PROFILE.email}`}
                className="hover:text-[#141413]"
              >
                {PROFILE.email}
              </a>
              <span aria-hidden="true">·</span>
              <a href={PROFILE.phoneHref} className="hover:text-[#141413]">
                {PROFILE.phoneDisplay}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#141413]"
              >
                {PROFILE.githubDisplay}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#141413]"
              >
                {PROFILE.linkedinShort}
              </a>
            </div>
          </div>

          <div className="w-full">
            <AsciiModelStage
              modelId={heroModelId}
              onModelChange={setHeroModelId}
              showModelSwitcher
              minHeightClass="h-[260px] sm:h-[360px] lg:h-[380px]"
            />
          </div>
        </section>

        {/* FLUSH SHOP & BENCH PLATES */}
        <section
          aria-label="Workshop hardware documentary plates"
          className="border-t border-[#CFCBC2] py-8 sm:py-10"
        >
          <div className="mb-4 font-mono text-[11px] font-medium tracking-[0.06em] text-[#67645C] uppercase">
            SHOP &amp; BENCH PLATES (REAL PHOTOGRAPHY · 1-BIT ATKINSON)
          </div>

          <div className="grid grid-cols-2 border-y border-[#CFCBC2] lg:grid-cols-4">
            {SHOP_PLATES.map((plate, index) => (
              <figure
                key={plate.id}
                className={`flex flex-col p-3 sm:px-5 sm:py-4 ${
                  index % 2 === 1 ? "border-l border-[#CFCBC2]" : ""
                } ${
                  index >= 2
                    ? "border-t border-[#CFCBC2] lg:border-t-0 lg:border-l lg:border-[#CFCBC2]"
                    : ""
                }`}
              >
                <div className="flex h-[108px] items-center justify-center sm:h-[136px]">
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    className="pixel-plate max-h-full w-full object-contain"
                  />
                </div>
                <figcaption className="mt-3 font-mono text-[11px] leading-snug text-[#67645C]">
                  <span className="sm:hidden">{plate.mobileCaption}</span>
                  <span className="hidden sm:inline">{plate.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 01 / SELECTED PROJECTS */}
        <section
          id="projects"
          className="border-t border-[#CFCBC2] py-12 sm:py-16"
        >
          <div className="mb-6 font-mono text-[12px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase">
            01 / SELECTED PROJECTS
          </div>

          <div className="divide-y divide-[#CFCBC2] border-t border-b border-[#CFCBC2]">
            {PROJECTS.map((project) => (
              <article
                key={project.slug}
                className="grid grid-cols-1 gap-6 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_560px] lg:items-start lg:gap-12"
              >
                <div className="flex min-w-0 flex-col justify-between">
                  <div>
                    <div className="font-mono text-[12px] text-[#67645C]">
                      <span className="sm:hidden">{project.mobileMetaLine}</span>
                      <span className="hidden sm:inline">{project.metaLine}</span>
                    </div>

                    <h3 className="mt-2.5 text-[22px] leading-snug font-semibold tracking-[-0.015em] text-[#141413] sm:text-[26px]">
                      {project.title}
                    </h3>

                    <p className="mt-3 text-[15px] leading-[1.6] text-[#5C5A54] sm:text-[16px]">
                      <span className="sm:hidden">{project.mobileSummary}</span>
                      <span className="hidden sm:inline">{project.summary}</span>
                    </p>

                    <div className="mt-4 hidden font-mono text-[12px] leading-relaxed text-[#67645C] sm:block">
                      {project.stack}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-[12px]">
                    <button
                      type="button"
                      onClick={() => setActiveDrawerProject(project)}
                      className="cursor-pointer py-1.5 font-medium text-[#141413] underline decoration-[#141413] underline-offset-4 transition-colors hover:text-[#B02F0F] hover:decoration-[#D9431F]"
                    >
                      Open panel
                    </button>
                    <span className="text-[#CFCBC2] sm:hidden" aria-hidden="true">
                      ·
                    </span>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="py-1.5 font-medium text-[#B02F0F] transition-colors hover:text-[#141413]"
                    >
                      [Full page ↗]
                    </Link>
                    {project.externalLinks.map((ext) => (
                      <a
                        key={ext.label}
                        href={ext.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden py-1.5 text-[#67645C] transition-colors hover:text-[#141413] sm:inline"
                      >
                        {ext.label} ↗
                      </a>
                    ))}
                  </div>
                </div>

                <div className="w-full">
                  {project.homeVisual.kind === "model" ? (
                    <AsciiModelStage
                      modelId={project.homeVisual.modelId}
                      caption={project.homeVisual.caption}
                      minHeightClass="h-[240px] sm:h-[320px]"
                    />
                  ) : (
                    <div>
                      <div className="grid grid-cols-1 divide-y divide-[#CFCBC2] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                        {project.homeVisual.plates.map((plate, idx) => (
                          <figure
                            key={plate.id}
                            className={`flex flex-col py-3 sm:py-0 ${
                              idx === 0
                                ? "sm:pr-5"
                                : "sm:pl-5 hidden sm:flex"
                            }`}
                          >
                            <div className="flex h-[200px] items-center justify-center sm:h-[240px]">
                              <img
                                src={plate.src}
                                alt={plate.alt}
                                className="pixel-plate max-h-full w-full object-contain"
                              />
                            </div>
                            <figcaption className="mt-3 font-mono text-[11px] text-[#67645C]">
                              <span className="sm:hidden">
                                {plate.mobileCaption}
                              </span>
                              <span className="hidden sm:inline">
                                {plate.caption}
                              </span>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 02 / EXPERIENCE */}
        <ExperienceLedger />

        {/* 03 / EDUCATION, CERTIFICATIONS & SKILLS */}
        <section
          id="education"
          className="border-t border-[#CFCBC2] py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_560px] lg:gap-12">
            <div>
              <div className="mb-4 font-mono text-[12px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase">
                03 / EDUCATION &amp; CERTIFICATIONS
              </div>

              <h2 className="text-[22px] font-semibold tracking-[-0.015em] text-[#141413] sm:text-[24px]">
                B.Eng, Computer Engineering — Covenant University
              </h2>

              <p className="mt-2 font-mono text-[12px] leading-relaxed text-[#67645C]">
                Expected 2027 · First Class standing · CGPA 4.62 / 5.0 · Computer architecture &amp; embedded systems
              </p>

              <div className="mt-6">
                <h3 className="text-[14px] font-semibold text-[#141413]">
                  Certifications
                </h3>
                <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-[#5C5A54]">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert} className="flex gap-2">
                      <span aria-hidden="true">•</span>
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="mt-8 hidden max-w-[440px] sm:block">
                <div className="flex h-[180px] items-center justify-start">
                  <img
                    src={PLATES.pcbMacro.src}
                    alt={PLATES.pcbMacro.alt}
                    className="pixel-plate max-h-full w-full object-contain object-left"
                  />
                </div>
                <figcaption className="mt-2.5 font-mono text-[11px] text-[#67645C]">
                  {PLATES.pcbMacro.caption}
                </figcaption>
              </figure>
            </div>

            <div>
              <div className="mb-4 font-mono text-[12px] font-medium tracking-[0.06em] text-[#67645C] uppercase">
                SKILLS &amp; TOOLING
              </div>

              <dl className="divide-y divide-[#CFCBC2] border-t border-b border-[#CFCBC2]">
                {SKILLS.map((row) => (
                  <div
                    key={row.category}
                    className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[170px_minmax(0,1fr)] sm:gap-4"
                  >
                    <dt className="font-mono text-[12px] font-medium text-[#141413]">
                      {row.category}
                    </dt>
                    <dd className="text-[14px] leading-relaxed text-[#5C5A54]">
                      {row.items}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <ContactSection />

      <ProjectDrawer
        project={activeDrawerProject}
        onClose={() => setActiveDrawerProject(null)}
      />
    </div>
  );
}
