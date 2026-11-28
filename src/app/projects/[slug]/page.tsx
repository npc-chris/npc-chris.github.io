import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AsciiModelStage } from "@/components/AsciiModelStage";
import { ContactSection } from "@/components/ContactSection";
import { PROFILE, PROJECT_BY_SLUG, PROJECTS } from "@/data/portfolio";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECT_BY_SLUG[slug];
  if (!project) {
    return { title: "Project Not Found — Chris Udonsi" };
  }
  return {
    title: `${project.title} (${project.code}) — Chris Udonsi`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const currentIdx = PROJECTS.findIndex((p) => p.slug === slug);
  if (currentIdx === -1) {
    notFound();
  }

  const project = PROJECTS[currentIdx];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  return (
    <div className="min-h-screen bg-[#F4F2EC] text-[#141413]">
      {/* Top navigation bar matching Screen 04b */}
      <header className="border-b border-[#141413] bg-[#F4F2EC]">
        <div className="mx-auto flex min-h-[60px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-10 lg:px-14">
          <Link
            href="/"
            className="flex min-h-[38px] items-center border border-[#141413] bg-[#F4F2EC] px-3.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:bg-[#EAE6DC]"
          >
            ← Back to index
          </Link>

          <span className="hidden font-mono text-[11px] tracking-[0.06em] text-[#67645C] uppercase md:inline">
            PROJECT {project.code} · {project.title}
          </span>

          <a
            href={PROFILE.cvUrl}
            download={PROFILE.cvFilename}
            className="flex min-h-[38px] items-center border border-[#141413] bg-[#F4F2EC] px-3.5 font-mono text-[11px] font-medium text-[#141413] transition-colors hover:bg-[#EAE6DC]"
          >
            Download CV (PDF)
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-10 sm:py-14 lg:px-14">
        {/* Eyebrow & Hero title */}
        <div className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase sm:text-[12px]">
          {project.dates}
          {project.externalLinks.length > 0 &&
            ` · ${project.externalLinks.map((l) => l.label).join(" · ")}`}
          {project.slug === "digital-fabrication-network" ? " · 138 COMMITS" : ""}
        </div>

        <h1 className="mt-3 text-[34px] leading-[1.14] font-semibold tracking-[-0.02em] text-[#141413] sm:text-[52px] lg:text-[58px] lg:leading-[64px]">
          {project.title}
        </h1>

        <p className="mt-4 max-w-[820px] text-[16px] leading-[1.6] text-[#5C5A54] sm:text-[17px]">
          {project.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 font-mono text-[12px]">
          <span className="text-[#67645C]">{project.stack}</span>
          {project.externalLinks.map((ext) => (
            <a
              key={ext.label}
              href={ext.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#B02F0F] underline decoration-[#B02F0F]/50 underline-offset-4 hover:text-[#141413]"
            >
              {ext.label} ↗
            </a>
          ))}
        </div>

        {/* 2-Column Stage + Technical Spec Breakdown */}
        <section className="mt-10 grid grid-cols-1 gap-8 border-t border-[#CFCBC2] pt-8 lg:grid-cols-[620px_minmax(0,1fr)] lg:items-start lg:gap-12">
          <div>
            {project.fullPageVisual.kind === "model" ? (
              <AsciiModelStage
                modelId={project.fullPageVisual.modelId}
                caption={project.fullPageVisual.caption}
                minHeightClass="h-[280px] sm:h-[360px]"
              />
            ) : (
              <div className="grid grid-cols-1 divide-y divide-[#CFCBC2] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                {project.fullPageVisual.plates.map((plate) => (
                  <figure key={plate.id} className="p-4">
                    <img
                      src={plate.src}
                      alt={plate.alt}
                      className="pixel-plate h-[220px] w-full object-contain"
                    />
                    <figcaption className="mt-3 font-mono text-[11px] text-[#67645C]">
                      {plate.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>

          <div className="divide-y divide-[#CFCBC2] border-t border-b border-[#CFCBC2]">
            {project.specBlocks.map((block) => (
              <div key={block.heading} className="py-5">
                <h2 className="text-[16px] font-semibold text-[#141413]">
                  {block.heading}
                </h2>
                <p className="mt-1.5 text-[15px] leading-[1.6] text-[#5C5A54]">
                  {block.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Flush 2-up Documentary Pointillism Plates */}
        <section className="mt-10 border-t border-[#CFCBC2] pt-6">
          <div className="grid grid-cols-1 divide-y divide-[#CFCBC2] border-b border-[#CFCBC2] pb-6 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {project.documentaryPlates.map((plate, idx) => (
              <figure
                key={plate.id}
                className={`flex flex-col py-4 sm:py-0 ${
                  idx === 0 ? "sm:pr-8" : "sm:pl-8"
                }`}
              >
                <div className="flex h-[200px] items-center justify-center sm:h-[230px]">
                  <img
                    src={plate.src}
                    alt={plate.alt}
                    className="pixel-plate max-h-full w-full object-contain"
                  />
                </div>
                <figcaption className="mt-3 font-mono text-[11px] text-[#67645C]">
                  {plate.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Next Project Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#141413] bg-[#EAE6DC] px-5 py-4 font-mono text-[12px]">
          <span className="text-[#141413]">
            Next project: {nextProject.title} ({nextProject.dates})
          </span>
          <Link
            href={`/projects/${nextProject.slug}`}
            className="font-medium text-[#B02F0F] hover:text-[#141413]"
          >
            Open {nextProject.title} →
          </Link>
        </div>
      </main>

      <ContactSection />
    </div>
  );
}
