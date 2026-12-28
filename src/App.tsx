import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  HomesteadCanvas,
  type HomesteadController,
  type PortfolioView,
} from './world/HomesteadCanvas';
import {
  createInitialHomesteadState,
  type ActivityId,
  type CameraPreset,
  type HomesteadState,
  type TimeOfDay,
} from './world/homesteadState';
import { soundEngine } from './world/soundEngine';
import { TopNav } from './components/TopNav';
import { WorldHud } from './components/WorldHud';
import { ProfilePanel } from './components/ProfilePanel';
import { ShowcasePanel } from './components/ShowcasePanel';
import { JourneyPanel } from './components/JourneyPanel';
import type { Lang } from './data/portfolioData';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Lang>('id');
  const [activeView, setActiveView] = useState<PortfolioView>(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'profile' || v === 'showcase' || v === 'journey') return v;
    return 'world';
  });
  const [homesteadState, setHomesteadState] = useState<HomesteadState>(() =>
    createInitialHomesteadState()
  );
  const [soundEnabled, setSoundEnabled] = useState(false);

  const controllerRef = useRef<HomesteadController | null>(null);
  const initialStateRef = useRef<HomesteadState>(homesteadState);

  useEffect(() => {
    document.body.dataset.view = activeView;
  }, [activeView]);

  useEffect(() => {
    document.title =
      lang === 'en'
        ? "Septiawan Hadi Prasetyo's Portfolio"
        : 'Portofolio Septiawan Hadi Prasetyo';
  }, [lang]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeView !== 'world') {
        setActiveView('world');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeView]);

  const handleToggleLang = useCallback(() => {
    soundEngine.playClick();
    setLang((prev) => (prev === 'id' ? 'en' : 'id'));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.enabled = next;
      if (next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleTriggerActivity = useCallback((activity: ActivityId) => {
    setActiveView('world');
    controllerRef.current?.triggerActivity(activity);
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPreset) => {
    controllerRef.current?.setCameraPreset(preset);
  }, []);

  const handleSelectTime = useCallback((time: TimeOfDay) => {
    controllerRef.current?.setTimeOfDay(time);
  }, []);

  const handleOpenPanel = useCallback((panel: 'profile' | 'showcase' | 'journey') => {
    setActiveView(panel);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Persistent 3D Mini Open-World Homestead Canvas */}
      <HomesteadCanvas
        lang={lang}
        activeView={activeView}
        initialState={initialStateRef.current}
        onStateSync={setHomesteadState}
        onOpenPanel={handleOpenPanel}
        controllerRef={controllerRef}
      />

      {/* Clean 3-Zone Top Navigation */}
      <TopNav
        lang={lang}
        activeView={activeView}
        onSelectView={setActiveView}
      />

      {/* Live Homestead HUD & Collapsible Bottom Dock (shown when exploring 3D World) */}
      {activeView === 'world' && (
        <WorldHud
          lang={lang}
          onToggleLang={handleToggleLang}
          state={homesteadState}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          onTriggerActivity={handleTriggerActivity}
          onSelectCamera={handleSelectCamera}
          onSelectTime={handleSelectTime}
        />
      )}

      {/* Adapted Editorial Portfolio Drawers */}
      {activeView === 'profile' && (
        <ProfilePanel
          lang={lang}
          onToggleLang={handleToggleLang}
          onClose={() => setActiveView('world')}
        />
      )}

      {activeView === 'showcase' && (
        <ShowcasePanel
          lang={lang}
          onToggleLang={handleToggleLang}
          onClose={() => setActiveView('world')}
        />
      )}

      {activeView === 'journey' && (
        <JourneyPanel
          lang={lang}
          onToggleLang={handleToggleLang}
          onClose={() => setActiveView('world')}
          homesteadState={homesteadState}
        />
      )}
    </div>
  );
};

export default App;
