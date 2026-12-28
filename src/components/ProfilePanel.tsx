import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Globe, X } from 'lucide-react';
import {
  CONTACT_CHANNELS,
  PROFILE_DATA,
  SKILL_GROUPS,
  WORK_EXPERIENCES,
  type Lang,
} from '../data/portfolioData';

interface ProfilePanelProps {
  lang: Lang;
  onToggleLang: () => void;
  onClose: () => void;
}

export const ProfilePanel: React.FC<ProfilePanelProps> = ({
  lang,
  onToggleLang,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    const email = 'septiawanhadi38@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'My Profile' : 'Profil Saya'}
      className="fixed inset-0 top-14 z-25 flex justify-end bg-[#18221b]/40 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-scroll w-full max-w-4xl h-full overflow-y-auto rounded-2xl bg-[#f6f3ec] text-[#1b261e] border border-[#1b261e]/15 shadow-2xl">
        {/* Panel Top Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 bg-[#f6f3ec] border-b border-[#1b261e]/12">
          <div className="text-xs font-medium text-[#526056]">
            {lang === 'en' ? 'Homestead Dossier · My Profile' : 'Catatan Studio · Profil Saya'}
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
          {/* Split Hero: Editorial Typography + Profile Video */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
            <div className="md:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-medium text-[#2d6a4f]">
                  {PROFILE_DATA.tagline[lang]}
                </p>
                <h1
                  className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1b261e] leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  {PROFILE_DATA.name}
                </h1>
                <p className="mt-2 text-sm font-medium text-[#526056]">
                  {PROFILE_DATA.role[lang]}
                </p>
              </div>

              <blockquote className="p-5 rounded-xl bg-[#ede9df] border border-[#1b261e]/10">
                <p className="font-display text-base italic leading-relaxed text-[#1b261e]">
                  {PROFILE_DATA.quote.lines.map((line, i) => (
                    <span
                      key={i}
                      className={`block ${line.accent ? 'text-[#2d6a4f] not-italic font-semibold' : ''}`}
                    >
                      {line.text}
                    </span>
                  ))}
                </p>
                <footer className="mt-3 text-xs text-[#526056]">
                  {PROFILE_DATA.quote.source}
                </footer>
              </blockquote>
            </div>

            <div className="md:col-span-5">
              <div className="h-72 md:h-full min-h-[260px] rounded-xl overflow-hidden bg-[#1e2721] border border-[#1b261e]/15 relative">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                >
                  <source src="./profile.mp4" type="video/mp4" />
                </video>
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-[#f7f5ef] text-xs">
                  Ciwidey · Bandung, Indonesia
                </div>
              </div>
            </div>
          </section>

          {/* Intro Biography */}
          <section className="pt-6 border-t border-[#1b261e]/12">
            <h2 className="font-display text-xl font-semibold text-[#1b261e]">
              {lang === 'en' ? 'About Me' : 'Tentang Saya'}
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#37443b] max-w-[70ch]">
              {PROFILE_DATA.intro[lang]}
            </p>

            {/* Biodata 2-Column Clean List */}
            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-6 border-t border-[#1b261e]/10">
              {PROFILE_DATA.biodata.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <dt className="text-xs font-medium text-[#526056]">{item.label[lang]}</dt>
                  <dd className="text-sm font-medium text-[#1b261e] flex items-center gap-2 flex-wrap">
                    {item.href ? (
                      <>
                        <a
                          href={item.href}
                          className="text-[#2d6a4f] hover:underline"
                        >
                          {item.value[lang]}
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6] transition-colors cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3 h-3 text-[#2d6a4f]" aria-hidden="true" />
                              <span>{lang === 'en' ? 'Copied' : 'Tersalin'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{lang === 'en' ? 'Copy' : 'Salin'}</span>
                            </>
                          )}
                        </button>
                      </>
                    ) : (
                      <span>{item.value[lang]}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Skill Highlights (Unboxed typographic grid — zero pill enclosures) */}
          <section className="pt-6 border-t border-[#1b261e]/12">
            <h2 className="font-display text-xl font-semibold text-[#1b261e]">
              {lang === 'en' ? 'Skill Highlights' : 'Highlight Keahlian'}
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {SKILL_GROUPS.map((group, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-[#ede9df]/70 border border-[#1b261e]/10"
                >
                  <h3 className="text-xs font-semibold text-[#2d6a4f]">
                    {group.title[lang]}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-[#1b261e]">
                    {group.items.map((item, i) => (
                      <React.Fragment key={i}>
                        <span>{item[lang]}</span>
                        {i < group.items.length - 1 && (
                          <span className="mx-2 text-[#526056]/60" aria-hidden="true">
                            ·
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Work Experience */}
          <section className="pt-6 border-t border-[#1b261e]/12">
            <div className="flex items-baseline justify-between gap-4 flex-wrap">
              <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                {lang === 'en' ? 'Work Experience' : 'Pengalaman Kerja'}
              </h2>
              <span className="text-xs text-[#526056]">
                {lang === 'en' ? 'Internship & Industry' : 'Magang & Industri'}
              </span>
            </div>

            <div className="mt-5 space-y-6">
              {WORK_EXPERIENCES.map((exp) => (
                <article
                  key={exp.company}
                  className="pb-6 border-b border-[#1b261e]/10 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <h3 className="text-base font-semibold text-[#1b261e]">{exp.company}</h3>
                    <span className="font-mono-tabular text-xs text-[#526056]">
                      {exp.period[lang]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[#2d6a4f]">{exp.role[lang]}</p>
                  <ul className="mt-3 space-y-2 text-sm text-[#37443b] list-disc pl-5">
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="leading-relaxed">
                        {h.detail[lang]}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          {/* Contact Channels */}
          <section className="pt-6 border-t border-[#1b261e]/12">
            <h2 className="font-display text-xl font-semibold text-[#1b261e]">
              {lang === 'en' ? 'Contact Me' : 'Hubungi Saya'}
            </h2>
            <p className="mt-1.5 text-sm text-[#526056]">
              {lang === 'en'
                ? 'Reach out through any channel below for collaboration, discussions, or opportunities.'
                : 'Silakan hubungi saya melalui saluran di bawah ini untuk kolaborasi, diskusi, atau peluang kerja sama.'}
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CONTACT_CHANNELS.map((ch) => (
                <a
                  key={ch.label}
                  href={ch.href}
                  target={ch.external ? '_blank' : undefined}
                  rel={ch.external ? 'noopener noreferrer' : undefined}
                  className="group flex items-center justify-between gap-3 p-4 rounded-xl bg-[#ede9df]/70 border border-[#1b261e]/10 hover:border-[#2d6a4f] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#526056]">{ch.label}</div>
                    <div className="text-sm font-semibold text-[#1b261e] truncate">
                      {ch.value}
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#526056] group-hover:text-[#2d6a4f] shrink-0"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
