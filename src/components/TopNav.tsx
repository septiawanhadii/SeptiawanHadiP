import React from 'react';
import { FileText } from 'lucide-react';
import type { Lang } from '../data/portfolioData';
import type { PortfolioView } from '../world/HomesteadCanvas';

interface TopNavProps {
  lang: Lang;
  activeView: PortfolioView;
  onSelectView: (view: PortfolioView) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  lang,
  activeView,
  onSelectView,
}) => {
  const navItems: Array<{ id: PortfolioView; labelId: string; labelEn: string }> = [
    { id: 'world', labelId: 'Dunia 3D', labelEn: '3D World' },
    { id: 'profile', labelId: 'Profil Saya', labelEn: 'My Profile' },
    { id: 'showcase', labelId: 'Showcase Karya', labelEn: 'Work Showcase' },
    { id: 'journey', labelId: 'Jejak Saya', labelEn: 'My Journey' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-[#f6f3ec]/95 border-b border-[#1b261e]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('world')}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#1b261e] hover:text-[#2d6a4f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Septiawan Hadi
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label={lang === 'en' ? 'Primary navigation' : 'Navigasi utama'}
          className="flex items-center gap-3 sm:gap-7 overflow-x-auto"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1b261e] font-semibold'
                    : 'text-[#526056] hover:text-[#1b261e]'
                }`}
              >
                {lang === 'en' ? item.labelEn : item.labelId}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[15px] h-[2px] bg-[#2d6a4f]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <a
          href="./cv-septiawan/"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2d6a4f] text-[#f7f5ef] hover:bg-[#23543e] transition-colors whitespace-nowrap shrink-0"
        >
          <FileText className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lang === 'en' ? 'View CV' : 'Lihat CV'}</span>
        </a>
      </div>
    </header>
  );
};
