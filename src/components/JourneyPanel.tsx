import React from 'react';
import { Globe, X } from 'lucide-react';
import {
  EDUCATION_HISTORY,
  WORK_EXPERIENCES,
  type Lang,
} from '../data/portfolioData';
import type { HomesteadState } from '../world/homesteadState';
import { computeGardenHealth } from '../world/homesteadState';

interface JourneyPanelProps {
  lang: Lang;
  onToggleLang: () => void;
  onClose: () => void;
  homesteadState: HomesteadState;
}

export const JourneyPanel: React.FC<JourneyPanelProps> = ({
  lang,
  onToggleLang,
  onClose,
  homesteadState,
}) => {
  const garden = computeGardenHealth(homesteadState.plots);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'en' ? 'My Journey' : 'Jejak Saya'}
      className="fixed inset-0 top-14 z-25 flex justify-end bg-[#18221b]/40 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-scroll w-full max-w-4xl h-full overflow-y-auto rounded-2xl bg-[#f6f3ec] text-[#1b261e] border border-[#1b261e]/15 shadow-2xl">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-8 py-4 bg-[#f6f3ec] border-b border-[#1b261e]/12">
          <div className="text-xs font-medium text-[#526056]">
            {lang === 'en' ? 'Field Notes · My Journey' : 'Catatan Perjalanan · Jejak Saya'}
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
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1b261e]">
              {lang === 'en' ? 'Work & Academic Journey' : 'Jejak Pekerjaan & Pendidikan'}
            </h1>
            <p className="mt-2 text-sm text-[#526056] max-w-[66ch]">
              {lang === 'en'
                ? 'Like tending a highland garden beside a home studio, every internship and semester adds deeper roots to my software engineering craft.'
                : 'Layaknya merawat kebun di samping rumah belajar, setiap pengalaman magang dan tahap akademik menumbuhkan fondasi rekayasa perangkat lunak saya.'}
            </p>
          </div>

          {/* Live Homestead Session Summary */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-[#ede9df]/80 border border-[#1b261e]/10">
            <div>
              <div className="text-xs text-[#526056]">
                {lang === 'en' ? 'Garden Waterings' : 'Kali Menyiram'}
              </div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#1b261e]">
                {homesteadState.waterCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526056]">
                {lang === 'en' ? 'Fertilizer Applied' : 'Kali Memupuk'}
              </div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#1b261e]">
                {homesteadState.fertilizeCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526056]">
                {lang === 'en' ? 'House Routines' : 'Aktivitas Rumah'}
              </div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#1b261e]">
                {homesteadState.houseTasksCompleted}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526056]">
                {lang === 'en' ? 'Garden Growth' : 'Pertumbuhan Kebun'}
              </div>
              <div className="mt-1 font-mono-tabular text-xl font-semibold text-[#2d6a4f]">
                {garden.avgGrowth}%
              </div>
            </div>
          </section>

          {/* 01. Jejak Pekerjaan */}
          <section className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
              <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                {lang === 'en' ? '01. Work & Internship Track' : '01. Jejak Pekerjaan'}
              </h2>
              <span className="text-xs text-[#526056]">
                {lang === 'en' ? 'Industry & Government' : 'Industri & Pemerintahan'}
              </span>
            </div>

            <ol className="relative pl-6 border-l border-[#1b261e]/15 space-y-8">
              {WORK_EXPERIENCES.map((exp) => (
                <li key={exp.company} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#2d6a4f] ring-4 ring-[#f6f3ec]"
                  />
                  <div className="text-xs font-medium text-[#2d6a4f]">
                    {exp.trackLabel[lang]}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-3 flex-wrap">
                    <h3 className="text-lg font-semibold text-[#1b261e]">{exp.company}</h3>
                    <span className="font-mono-tabular text-xs text-[#526056]">
                      {exp.period[lang]}
                    </span>
                  </div>

                  <ul className="mt-3 space-y-2.5 text-sm text-[#37443b]">
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="leading-relaxed">
                        {h.title && (
                          <strong className="font-semibold text-[#1b261e]">
                            {h.title[lang]}:{' '}
                          </strong>
                        )}
                        <span>{h.detail[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          {/* 02. Jejak Pendidikan */}
          <section className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#1b261e]/12 pb-2">
              <h2 className="font-display text-xl font-semibold text-[#1b261e]">
                {lang === 'en' ? '02. Education Track' : '02. Jejak Pendidikan'}
              </h2>
              <span className="text-xs text-[#526056]">
                {lang === 'en' ? 'Formal Studies' : 'Riwayat Akademik'}
              </span>
            </div>

            <ol className="relative pl-6 border-l border-[#1b261e]/15 space-y-8">
              {EDUCATION_HISTORY.map((edu) => (
                <li key={edu.institution} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#c86d3b] ring-4 ring-[#f6f3ec]"
                  />
                  <div className="text-xs font-medium text-[#c86d3b]">{edu.badge[lang]}</div>
                  <h3 className="mt-1 text-lg font-semibold text-[#1b261e]">
                    {edu.institution}
                  </h3>
                  <p className="text-sm font-medium text-[#2d6a4f]">{edu.degree[lang]}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#37443b] max-w-[68ch]">
                    {edu.description[lang]}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
};
