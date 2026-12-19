import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import {
  CameraPresetId,
  NfcCardScene,
} from '../components/three/NfcCardScene';
import {
  CARD_FINISHES,
  CARD_PROFILES,
  CardFinishId,
} from '../components/three/nfcCardTextures';

interface Showcase3DPageProps {
  onBack: () => void;
}

const CAMERA_OPTIONS: { id: CameraPresetId; label: string }[] = [
  { id: 'hero', label: 'Hero' },
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'QR & Back' },
  { id: 'iso', label: 'Isometric' },
];

export function Showcase3DPage({ onBack }: Showcase3DPageProps) {
  const [profileId, setProfileId] = useState(CARD_PROFILES[0].id);
  const [finishId, setFinishId] = useState<CardFinishId>('midnight');
  const [explode, setExplode] = useState(0);
  const [studioMode, setStudioMode] = useState<'dark' | 'light'>('dark');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('hero');
  const [cameraPresetTick, setCameraPresetTick] = useState(0);
  const [dockOpen, setDockOpen] = useState(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isDark = studioMode === 'dark';

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden ${
        isDark ? 'bg-[#070D19] text-slate-100' : 'bg-[#EAF0F6] text-slate-900'
      }`}
    >
      {/* Isolated Full-Bleed WebGL Viewport */}
      <div className="absolute inset-0">
        <NfcCardScene
          profileId={profileId}
          finishId={finishId}
          explode={explode}
          studioMode={studioMode}
          cameraPreset={cameraPreset}
          cameraPresetTick={cameraPresetTick}
        />
      </div>

      {/* Minimal Top-Left Spec Badge (solid/rgba surface — no backdrop-filter over WebGL) */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
            isDark
              ? 'bg-[rgba(11,18,32,0.88)] border-white/15 text-white hover:bg-[rgba(20,32,56,0.95)]'
              : 'bg-[rgba(255,255,255,0.92)] border-slate-300 text-slate-900 hover:bg-white'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <div
          className={`px-3.5 py-2 rounded-lg border ${
            isDark
              ? 'bg-[rgba(11,18,32,0.82)] border-white/10 text-slate-200'
              : 'bg-[rgba(255,255,255,0.88)] border-slate-300 text-slate-800'
          }`}
        >
          <div className="font-display text-xs font-bold tracking-tight">
            N3Rah NFC Titanium Card · 3D Lab
          </div>
          <div className="text-[11px] font-mono opacity-70">
            Drag to orbit · Scroll to zoom · H to hide HUD
          </div>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (zero side panels, no backdrop-filter over WebGL) */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[min(940px,95vw)] w-full pointer-events-none">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium rounded-t-lg border cursor-pointer ${
            isDark
              ? 'bg-[rgba(11,18,32,0.9)] border-white/15 text-slate-200 hover:text-white'
              : 'bg-[rgba(255,255,255,0.94)] border-slate-300 text-slate-700 hover:text-slate-950'
          }`}
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Hide Controls
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Show Controls
            </>
          )}
        </button>

        {dockOpen && (
          <div
            className={`pointer-events-auto w-full rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 ${
              isDark
                ? 'bg-[rgba(11,18,32,0.92)] border-white/15 text-slate-200'
                : 'bg-[rgba(255,255,255,0.95)] border-slate-300 text-slate-800'
            }`}
          >
            {/* Card Profile Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium opacity-70">Profile</span>
              <select
                value={profileId}
                onChange={(e) => setProfileId(e.target.value)}
                aria-label="Select team NFC card profile"
                className={`px-2.5 py-1.5 text-xs rounded-md border focus:outline-none ${
                  isDark
                    ? 'bg-[#060B14] border-white/15 text-white'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                {CARD_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Finish Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium opacity-70">Finish</span>
              <div className="flex items-center gap-1.5">
                {CARD_FINISHES.map((fin) => {
                  const active = finishId === fin.id;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      title={fin.label}
                      aria-label={`Select ${fin.label} finish`}
                      onClick={() => setFinishId(fin.id)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        active
                          ? 'scale-110 border-sky-400'
                          : 'border-white/30 hover:scale-105'
                      }`}
                      style={{ backgroundColor: fin.swatch }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Exploded Hardware Layers Slider */}
            <div className="flex items-center gap-2 min-w-[170px]">
              <Layers className="w-3.5 h-3.5 opacity-70 shrink-0" />
              <span className="text-[11px] font-medium opacity-70 whitespace-nowrap">
                Explode
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(explode * 100)}
                onChange={(e) => setExplode(Number(e.target.value) / 100)}
                aria-label="Exploded view separation"
                className="w-24 accent-sky-400 cursor-pointer"
              />
              <span className="text-[11px] font-mono tabular-nums w-8 text-right">
                {Math.round(explode * 100)}%
              </span>
            </div>

            {/* Camera View Presets */}
            <div className="flex items-center gap-1">
              {CAMERA_OPTIONS.map((cam) => {
                const active = cameraPreset === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      setCameraPreset(cam.id);
                      setCameraPresetTick((t) => t + 1);
                    }}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-400 text-slate-950 font-semibold'
                        : isDark
                        ? 'text-slate-300 hover:bg-white/10'
                        : 'text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cam.label}
                  </button>
                );
              })}
            </div>

            {/* Studio Lighting Toggle */}
            <button
              type="button"
              onClick={() =>
                setStudioMode((m) => (m === 'dark' ? 'light' : 'dark'))
              }
              title={isDark ? 'Switch to light studio' : 'Switch to dark studio'}
              aria-label={isDark ? 'Switch to light studio' : 'Switch to dark studio'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium rounded-md border cursor-pointer ${
                isDark
                  ? 'border-white/15 bg-white/5 hover:bg-white/10 text-white'
                  : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-900'
              }`}
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
