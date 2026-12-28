import React, { useState } from 'react';
import { ArrowUpRight, Eye, FileText, Globe, X } from 'lucide-react';
import {
  CERTIFICATES,
  PROJECTS,
  PUBLICATIONS,
  UIUX_CASE_STUDIES,
  type CertificateItem,
  type Lang,
} from '../data/portfolioData';

interface ShowcasePanelProps {
  lang: Lang;
  onToggleLang: () => void;
  onClose: () => void;
}

type ShowcaseFilter = 'all' | 'projects' | 'uiux' | 'publications' | 'certificates';

export const ShowcasePanel: React.FC<ShowcasePanelProps> = ({
  lang,
  onToggleLang,
  onClose,
}) => {
  const [filter, setFilter] = useState<ShowcaseFilter>('all');
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  const filterTabs: Array<{ id: ShowcaseFilter; labelId: string; labelEn: string }> = [
    { id: 'all', labelId: 'Semua', labelEn: 'All' },
    { id: 'projects', labelId: `Proyek (${PROJECTS.length})`, labelEn: `Projects (${PROJECTS.length})` },
    { id: 'uiux', labelId: 'UI/UX (2)', labelEn: 'UI/UX (2)' },
    { id: 'publications', labelId: 'Publikasi (4)', labelEn: 'Publications (4)' },
    { id: 'certificates', labelId: `Sertifikat (${CERTIFICATES.length})`, labelEn: `Certificates (${CERTIFICATES.length})` },
  ];

  const showProjects = filter === 'all' || filter === 'projects';
  const showUiUx = filter === 'all' || filter === 'uiux';
  const showPubs = filter === 'all' || filter === 'publications';
  const showCerts = filter === 'all' || filter === 'certificates';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'Work Showcase' : 'Showcase Karya'}
      className="fixed inset-0 top-14 z-25 flex justify-end bg-[#18221b]/40 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-scroll w-full max-w-5xl h-full overflow-y-auto rounded-2xl bg-[#f6f3ec] text-[#1b261e] border border-[#1b261e]/15 shadow-2xl">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 bg-[#f6f3ec] border-b border-[#1b261e]/12">
          <div className="text-xs font-medium text-[#526056]">
            {lang === 'en' ? 'Homestead Archive · Work Showcase' : 'Arsip Karya · Showcase Karya'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'id' ? 'English' : 'Indonesia'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'en' ? 'Return to 3D World' : 'Kembali ke Dunia 3D'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1b261e] text-[#f6f3ec] hover:bg-[#2d6a4f] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? '3D World' : 'Dunia 3D'}</span>
            </button>
          </div>
        </div>

        <div className="px-6 sm:px-10 py-8 space-y-10">
          {/* Header + Functional Category Filter */}
          <div className="space-y-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1b261e]">
                {lang === 'en' ? 'Selected Works & Credentials' : 'Showcase Karya & Kredensial'}
              </h1>
              <p className="mt-2 text-sm text-[#526056] max-w-[66ch]">
                {lang === 'en'
                  ? 'Web, mobile, AI engineering projects, UI/UX case studies, published journals, and verified certifications cultivated along the way.'
                  : 'Kumpulan proyek web, mobile, AI, studi kasus UI/UX, publikasi jurnal, serta sertifikasi terverifikasi yang dibangun dan dirawat.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap p-1 bg-[#e8e3d8] rounded-xl w-fit">
              {filterTabs.map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#2d6a4f] text-[#f7f5ef]'
                        : 'text-[#37443b] hover:text-[#1b261e]'
                    }`}
                  >
                    {lang === 'en' ? tab.labelEn : tab.labelId}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 01. Projects */}
          {showProjects && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
                <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                  {lang === 'en' ? '01. Engineering & AI Projects' : '01. Proyek Pengembangan & AI'}
                </h2>
                <span className="font-mono-tabular text-xs text-[#526056]">
                  {PROJECTS.length} {lang === 'en' ? 'works' : 'karya'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROJECTS.map((project) => (
                  <article
                    key={project.id}
                    className="flex flex-col justify-between p-5 rounded-xl bg-[#ede9df]/70 border border-[#1b261e]/10 hover:border-[#2d6a4f]/50 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#526056]">
                        <span className="font-mono-tabular text-[#c86d3b] font-semibold">
                          {project.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.typeLabel}</span>
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-[#1b261e]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#37443b]">
                        {project.description[lang]}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#1b261e]/10 flex flex-wrap gap-3">
                      {project.links.map((lnk, idx) => (
                        <a
                          key={idx}
                          href={lnk.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d6a4f] hover:text-[#1b4332] hover:underline"
                        >
                          <span>{lnk.label[lang]}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 02. UI/UX Case Studies */}
          {showUiUx && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
                <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                  {lang === 'en' ? '02. UI/UX Case Studies' : '02. Studi Kasus UI/UX'}
                </h2>
                <span className="text-xs text-[#526056]">Figma Prototypes</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {UIUX_CASE_STUDIES.map((study) => (
                  <article
                    key={study.title}
                    className="p-5 rounded-xl bg-[#ede9df]/70 border border-[#1b261e]/10 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-[#c86d3b] font-medium">UI/UX Design</div>
                      <h3 className="mt-1 text-base font-semibold text-[#1b261e]">
                        {study.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#37443b] leading-relaxed">
                        {study.description[lang]}
                      </p>
                    </div>
                    <a
                      href={study.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d6a4f] hover:underline w-fit"
                    >
                      <span>{lang === 'en' ? 'Open Figma Prototype' : 'Buka File Desain (Figma)'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 03. Publications */}
          {showPubs && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
                <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                  {lang === 'en' ? '03. Journals & Articles' : '03. Jurnal & Artikel Publikasi'}
                </h2>
                <span className="font-mono-tabular text-xs text-[#526056]">
                  {PUBLICATIONS.length} {lang === 'en' ? 'entries' : 'publikasi'}
                </span>
              </div>

              <ul className="divide-y divide-[#1b261e]/10">
                {PUBLICATIONS.map((pub, idx) => (
                  <li key={idx} className="py-4 first:pt-1 last:pb-1">
                    <h3 className="text-sm font-semibold text-[#1b261e] leading-snug">
                      {pub.title[lang]}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-2 flex-wrap text-xs text-[#526056]">
                      <a
                        href={pub.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#2d6a4f] hover:underline"
                      >
                        <span>{pub.linkLabel[lang]}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <span aria-hidden="true">·</span>
                      <span>{pub.venue}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 04. Certifications */}
          {showCerts && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
                <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                  {lang === 'en' ? '04. Supporting Certifications' : '04. Sertifikat Pendukung'}
                </h2>
                <span className="font-mono-tabular text-xs text-[#526056]">
                  {CERTIFICATES.length} {lang === 'en' ? 'credentials' : 'sertifikat'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CERTIFICATES.map((cert) => (
                  <button
                    key={cert.name}
                    type="button"
                    onClick={() => setActiveCert(cert)}
                    className="group text-left p-4 rounded-xl bg-[#ede9df]/70 border border-[#1b261e]/10 hover:border-[#2d6a4f] transition-colors flex flex-col justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <div className="text-xs text-[#526056]">{cert.issuer}</div>
                      <h3 className="mt-1 text-sm font-semibold text-[#1b261e] leading-snug">
                        {cert.name}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2d6a4f] group-hover:translate-x-0.5 transition-transform">
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Preview' : 'Pratinjau'}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Certificate Preview Lightbox Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.name}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveCert(null);
          }}
        >
          <div className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-2xl overflow-hidden bg-[#f6f3ec] text-[#1b261e] border border-[#1b261e]/20 shadow-2xl">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#1b261e]/12">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#1b261e] truncate">
                  {activeCert.name}
                </h3>
                <p className="text-xs text-[#526056]">{activeCert.issuer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activeCert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2d6a4f] text-[#f7f5ef] hover:bg-[#23543e]"
                >
                  <span>{lang === 'en' ? 'Open Official Link' : 'Buka Tautan Resmi'}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label={lang === 'en' ? 'Close preview' : 'Tutup pratinjau'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-[420px] bg-[#e8e3d8]">
              {activeCert.externalOnly ? (
                <div className="h-full min-h-[420px] flex flex-col items-center justify-center p-8 text-center space-y-4">
                  <FileText className="w-10 h-10 text-[#2d6a4f]" aria-hidden="true" />
                  <h4 className="font-display text-xl font-semibold text-[#1b261e]">
                    {lang === 'en'
                      ? 'Direct Verification Required'
                      : 'Pratinjau Dibatasi Penyedia Kredensial'}
                  </h4>
                  <p className="text-sm text-[#526056] max-w-md leading-relaxed">
                    {lang === 'en'
                      ? 'This credential provider (Google Skills / Skillshop) requires direct verification on their official platform.'
                      : 'Penyedia kredensial ini (Google Skills / Skillshop) mengharuskan verifikasi langsung di platform resmi mereka.'}
                  </p>
                  <a
                    href={activeCert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#2d6a4f] text-[#f7f5ef] hover:bg-[#23543e]"
                  >
                    <span>
                      {lang === 'en'
                        ? 'Open Official Certificate'
                        : 'Buka Profil / Sertifikat Resmi'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <iframe
                  src={activeCert.url}
                  title={activeCert.name}
                  className="w-full h-[68vh] border-0 block"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
