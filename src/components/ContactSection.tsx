import { CONTACT_LINKS } from "@/data/portfolio";

export function ContactSection() {
  return (
    <footer
      id="contact"
      className="border-t border-[#141413] bg-[#EAE6DC]"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-10 sm:py-14 lg:px-14">
        <div className="mb-5 font-mono text-[12px] font-medium tracking-[0.06em] text-[#B02F0F] uppercase">
          04 / CONTACT &amp; DIRECT LINKS
        </div>

        <div className="divide-y divide-[#CFCBC2] border-t border-b border-[#CFCBC2]">
          {CONTACT_LINKS.map((row) => (
            <a
              key={row.label}
              href={row.href}
              target={row.external ? "_blank" : undefined}
              rel={row.external ? "noopener noreferrer" : undefined}
              download={row.download ? "Chris_Udonsi_CV.pdf" : undefined}
              className="group relative flex min-h-[48px] items-center justify-between gap-4 py-3 pr-2 pl-2 transition-colors hover:bg-[#F4F2EC]/60"
            >
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-0 w-[2px] bg-[#D9431F] opacity-0 transition-opacity group-hover:opacity-100"
              />
              <span className="shrink-0 font-mono text-[12px] text-[#67645C]">
                {row.label}
              </span>
              <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                <span
                  className={`truncate font-mono text-[12px] sm:font-sans sm:text-[14px] ${
                    row.highlight
                      ? "font-medium text-[#B02F0F] underline decoration-[#B02F0F]/50 underline-offset-4"
                      : "font-medium text-[#141413]"
                  }`}
                >
                  {row.value}
                </span>
                <span
                  aria-hidden="true"
                  className={`shrink-0 font-mono text-[13px] ${
                    row.highlight
                      ? "text-[#B02F0F]"
                      : "text-[#67645C] group-hover:text-[#141413]"
                  }`}
                >
                  {row.glyph}
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-2 font-mono text-[11px] tracking-[0.04em] text-[#67645C] sm:flex-row sm:items-center sm:justify-between">
          <span>CHRIS UDONSI · LAGOS, NIGERIA · PORTFOLIO REV 02</span>
          <span>ARCHIVAL PAPER (#F4F2EC) + CARBON 3D ASCII (#141413)</span>
        </div>
      </div>
    </footer>
  );
}
