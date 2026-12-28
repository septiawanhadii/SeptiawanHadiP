import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Globe,
  Home,
  Moon,
  Sprout,
  Sun,
  Sunset,
  Trees,
  Volume2,
  VolumeX,
  Compass,
} from 'lucide-react';
import {
  ACTIVITIES,
  computeGardenHealth,
  type ActivityId,
  type CameraPreset,
  type HomesteadState,
  type TimeOfDay,
  type ZoneId,
} from '../world/homesteadState';
import type { Lang } from '../data/portfolioData';

interface WorldHudProps {
  lang: Lang;
  onToggleLang: () => void;
  state: HomesteadState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onTriggerActivity: (activity: ActivityId) => void;
  onSelectCamera: (preset: CameraPreset) => void;
  onSelectTime: (time: TimeOfDay) => void;
}

const ZONE_LABELS: Record<ZoneId, { id: string; en: string }> = {
  house: { id: 'Wilayah Rumah', en: 'House Zone' },
  garden: { id: 'Wilayah Kebun', en: 'Garden Zone' },
  path: { id: 'Teras Penghubung', en: 'Connecting Courtyard' },
  meadow: { id: 'Lahan Sekitar', en: 'Highland Meadow' },
};

export const WorldHud: React.FC<WorldHudProps> = ({
  lang,
  onToggleLang,
  state,
  soundEnabled,
  onToggleSound,
  onTriggerActivity,
  onSelectCamera,
  onSelectTime,
}) => {
  const [dockOpen, setDockOpen] = useState(true);
  const garden = computeGardenHealth(state.plots);
  const currentAct = state.activeActivity
    ? ACTIVITIES[state.activeActivity]
    : state.pendingActivity
      ? ACTIVITIES[state.pendingActivity]
      : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'KeyM') {
        onToggleSound();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onToggleSound]);

  const timeOptions: Array<{ id: TimeOfDay; labelId: string; labelEn: string; icon: React.ReactNode }> = [
    { id: 'morning', labelId: 'Pagi', labelEn: 'Morning', icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'golden', labelId: 'Sore', labelEn: 'Golden', icon: <Sunset className="w-3.5 h-3.5" /> },
    { id: 'evening', labelId: 'Malam', labelEn: 'Evening', icon: <Moon className="w-3.5 h-3.5" /> },
  ];

  const nextTime: TimeOfDay =
    state.timeOfDay === 'morning'
      ? 'golden'
      : state.timeOfDay === 'golden'
        ? 'evening'
        : 'morning';

  const currentTimeMeta = timeOptions.find((t) => t.id === state.timeOfDay)!;

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Compact Top-Left Homestead Status Readout (Zero backdrop-filter, zero pulsing dots) */}
      <aside
        aria-label={lang === 'en' ? 'Homestead status' : 'Status rumah dan kebun'}
        className="pointer-events-auto fixed top-[68px] left-4 bg-[#f6f3ec]/95 border border-[#1b261e]/12 rounded-xl px-4 py-3 shadow-sm max-w-[290px]"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#2d6a4f] tracking-tight">
            {ZONE_LABELS[state.zone][lang]}
          </span>
          <span className="font-mono-tabular text-[11px] text-[#526056]">
            {lang === 'en' ? 'Ciwidey Studio' : 'Studio Ciwidey'}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-2 pt-2 border-t border-[#1b261e]/10">
          <div>
            <div className="text-[10px] text-[#526056]">
              {lang === 'en' ? 'Energy' : 'Energi'}
            </div>
            <div className="font-mono-tabular text-sm font-semibold text-[#1b261e]">
              {Math.round(state.energy)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#526056]">
              {lang === 'en' ? 'Focus' : 'Fokus'}
            </div>
            <div className="font-mono-tabular text-sm font-semibold text-[#1b261e]">
              {Math.round(state.focus)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#526056]">
              {lang === 'en' ? 'Soil' : 'Lembap'}
            </div>
            <div className="font-mono-tabular text-sm font-semibold text-[#1b261e]">
              {garden.avgMoisture}%
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#526056]">
              {lang === 'en' ? 'Growth' : 'Subur'}
            </div>
            <div className="font-mono-tabular text-sm font-semibold text-[#2d6a4f]">
              {garden.avgGrowth}%
            </div>
          </div>
        </div>

        {currentAct ? (
          <div className="mt-2.5 pt-2 border-t border-[#1b261e]/10 text-xs text-[#1b261e]">
            <div className="font-medium leading-snug">
              {lang === 'en' ? currentAct.actionEn : currentAct.actionId}
            </div>
            {state.activeActivity && state.activityDuration > 0 && (
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#1b261e]/10 overflow-hidden">
                <div
                  className="h-full bg-[#2d6a4f] transition-all duration-200"
                  style={{
                    width: `${Math.round(
                      ((state.activityDuration - state.activityTimer) / state.activityDuration) * 100
                    )}%`,
                  }}
                />
              </div>
            )}
          </div>
        ) : state.lastLog ? (
          <p className="mt-2.5 pt-2 border-t border-[#1b261e]/10 text-[11px] leading-relaxed text-[#526056]">
            {lang === 'en' ? state.lastLog.textEn : state.lastLog.textId}
          </p>
        ) : (
          <p className="mt-2 pt-2 border-t border-[#1b261e]/10 text-[11px] text-[#526056]">
            {lang === 'en'
              ? 'WASD move · Click station or beds · Drag to orbit'
              : 'WASD gerak · Klik stasiun/kebun · Geser untuk putar'}
          </p>
        )}
      </aside>

      {/* Unified Collapsible Bottom Control Dock (Zero Center Occlusion) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[min(940px,94vw)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          aria-expanded={dockOpen}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg rounded-b-md bg-[#f6f3ec]/95 border border-[#1b261e]/15 text-[11px] font-semibold text-[#1b261e] hover:bg-[#ede8dc] transition-colors cursor-pointer shadow-sm"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Hide Controls [H]' : 'Sembunyikan Kontrol [H]'}</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'en' ? 'Show Controls [H]' : 'Tampilkan Kontrol [H]'}</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div className="pointer-events-auto w-full bg-[#f6f3ec]/96 border border-[#1b261e]/14 rounded-2xl px-3.5 py-2.5 shadow-md flex flex-wrap items-center justify-between gap-2.5">
            {/* Group 1: Aktivitas Rumah (Belajar, Tidur, Masak) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#526056] pr-1 whitespace-nowrap">
                {lang === 'en' ? 'House' : 'Rumah'}
              </span>
              <button
                type="button"
                onClick={() => onTriggerActivity('study')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  state.activeActivity === 'study' || state.pendingActivity === 'study'
                    ? 'bg-[#2d6a4f] text-[#f7f5ef]'
                    : 'bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Study' : 'Belajar'}</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerActivity('sleep')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  state.activeActivity === 'sleep' || state.pendingActivity === 'sleep'
                    ? 'bg-[#2d6a4f] text-[#f7f5ef]'
                    : 'bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Sleep' : 'Tidur'}</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerActivity('cook')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  state.activeActivity === 'cook' || state.pendingActivity === 'cook'
                    ? 'bg-[#c86d3b] text-[#f7f5ef]'
                    : 'bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6]'
                }`}
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Cook' : 'Masak'}</span>
              </button>
            </div>

            <div className="hidden md:block h-6 w-px bg-[#1b261e]/12" aria-hidden="true" />

            {/* Group 2: Aktivitas Kebun (Siram, Pupuk) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#526056] pr-1 whitespace-nowrap">
                {lang === 'en' ? 'Garden' : 'Kebun'}
              </span>
              <button
                type="button"
                onClick={() => onTriggerActivity('water')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  state.activeActivity === 'water' || state.pendingActivity === 'water'
                    ? 'bg-[#2b7a9b] text-[#f7f5ef]'
                    : 'bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6]'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Water' : 'Siram'}</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerActivity('fertilize')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  state.activeActivity === 'fertilize' || state.pendingActivity === 'fertilize'
                    ? 'bg-[#2d6a4f] text-[#f7f5ef]'
                    : 'bg-[#e8e3d8] text-[#1b261e] hover:bg-[#ddd6c6]'
                }`}
              >
                <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'en' ? 'Fertilize' : 'Beri Pupuk'}</span>
              </button>
            </div>

            <div className="hidden md:block h-6 w-px bg-[#1b261e]/12" aria-hidden="true" />

            {/* Group 3: Camera Views, Time of Day, Language, Audio */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectCamera('overview')}
                title={lang === 'en' ? 'Overview Camera' : 'Kamera Keseluruhan'}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{lang === 'en' ? 'All' : 'Semua'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectCamera('house')}
                title={lang === 'en' ? 'Focus House' : 'Fokus Rumah'}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectCamera('garden')}
                title={lang === 'en' ? 'Focus Garden' : 'Fokus Kebun'}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Trees className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTime(nextTime)}
                aria-label={lang === 'en' ? 'Switch time of day' : 'Ganti waktu hari'}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors whitespace-nowrap cursor-pointer"
              >
                {currentTimeMeta.icon}
                <span>{lang === 'en' ? currentTimeMeta.labelEn : currentTimeMeta.labelId}</span>
              </button>
              <button
                type="button"
                onClick={onToggleLang}
                aria-label={lang === 'en' ? 'Switch to Indonesian' : 'Ganti ke Bahasa Inggris'}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang.toUpperCase()}</span>
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute audio' : 'Enable audio'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#1b261e] bg-[#e8e3d8] hover:bg-[#ddd6c6] transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
