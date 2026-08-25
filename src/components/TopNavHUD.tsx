import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Layers,
  Eye,
  Mic,
  ShieldAlert,
  Compass,
  Share2,
  UserCheck,
} from 'lucide-react';
import { ActiveTab } from '../types';
import { isSoundEnabled, toggleSound, playClickSound } from '../utils/audio';

interface TopNavHUDProps {
  activeTab: ActiveTab;
  setActiveTab?: (tab: ActiveTab) => void;
  onSelectTab?: (tab: ActiveTab) => void;
  onReboot?: () => void;
  onOpenProfile?: () => void;
  cognitiveProfileBadge?: number;
}

export const TopNavHUD: React.FC<TopNavHUDProps> = ({
  activeTab,
  setActiveTab,
  onSelectTab,
  onReboot,
  onOpenProfile,
  cognitiveProfileBadge,
}) => {
  const [time, setTime] = useState<string>('');
  const [soundOn, setSoundOn] = useState<boolean>(isSoundEnabled());
  const [neuralLoad, setNeuralLoad] = useState<number>(34);

  const handleTabChange = (tab: ActiveTab) => {
    if (typeof setActiveTab === 'function') {
      setActiveTab(tab);
    }
    if (typeof onSelectTab === 'function') {
      onSelectTab(tab);
    }
  };

  const handleOpenProfileClick = () => {
    if (typeof onOpenProfile === 'function') {
      onOpenProfile();
    } else {
      handleTabChange('memory');
    }
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0').slice(0, 2));
    };
    updateTime();
    const interval = setInterval(updateTime, 100);
    return () => clearInterval(interval);
  }, []);

  // Subtle natural fluctuation for neural load telemetry
  useEffect(() => {
    const interval = setInterval(() => {
      setNeuralLoad((prev) => {
        const delta = (Math.random() - 0.5) * 6;
        return Math.min(88, Math.max(22, Math.round(prev + delta)));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSoundToggle = () => {
    const res = toggleSound();
    setSoundOn(res);
    playClickSound();
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'core', label: 'CORE', icon: Layers },
    { id: 'learn', label: 'LEARN', icon: Sparkles },
    { id: 'vision', label: 'ANALYZE', icon: Eye },
    { id: 'simulate', label: 'SIMULATE', icon: Compass },
    { id: 'voice', label: 'DEBATE', icon: Mic },
    { id: 'graph', label: 'CREATE', icon: Share2 },
    { id: 'exam', label: 'TEST', icon: ShieldAlert },
  ];

  return (
    <header
      id="nexus-topnav-hud"
      className="w-full bg-[#050814]/90 border-b border-cyan-500/20 backdrop-blur-md sticky top-0 z-40 px-4 py-2.5 font-mono select-none"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Branding & Core Telemetry */}
        <div className="flex items-center space-x-4">
          <button
            id="nexus-brand-btn"
            onClick={() => {
              playClickSound(900);
              handleTabChange('core');
            }}
            className="flex items-center space-x-2.5 group cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 rounded border border-cyan-400/50 bg-cyan-950/40 flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.3)] group-hover:border-cyan-300">
              <span className="w-2.5 h-2.5 bg-cyan-400 rounded-sm animate-pulse" />
            </div>
            <div className="text-left">
              <div className="text-sm font-bold tracking-[0.2em] text-cyan-300 group-hover:text-cyan-200">
                N E X U S
              </div>
              <div className="text-[10px] text-cyan-500/70 tracking-widest -mt-0.5">
                NEURAL MATRIX v3.7
              </div>
            </div>
          </button>

          {/* Telemetry pill */}
          <div className="hidden lg:flex items-center space-x-3 bg-black/40 border border-cyan-950 px-3 py-1 rounded text-[11px] text-gray-400">
            <div className="flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>LOAD:</span>
              <span className="text-cyan-300 font-semibold">{neuralLoad}%</span>
            </div>
            <span className="text-cyan-800">|</span>
            <div className="flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>SYNC:</span>
              <span className="text-emerald-300">12ms</span>
            </div>
            <span className="text-cyan-800">|</span>
            <span className="text-cyan-400/80">{time}</span>
          </div>
        </div>

        {/* Center: Environment Nav Buttons */}
        <nav className="flex items-center overflow-x-auto py-1 space-x-1.5 sm:space-x-2 max-w-full">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            const isExam = item.id === 'exam';

            return (
              <button
                key={item.id}
                id={`nexus-nav-${item.id}`}
                onClick={() => {
                  playClickSound(isActive ? 600 : 950);
                  handleTabChange(item.id);
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold tracking-wider flex items-center space-x-1.5 transition-all cursor-pointer ${
                  isActive
                    ? isExam
                      ? 'bg-rose-950/80 text-rose-300 border border-rose-500 glow-red'
                      : 'bg-cyan-950/80 text-cyan-200 border border-cyan-400 glow-cyan'
                    : isExam
                    ? 'text-rose-400/70 hover:text-rose-300 hover:bg-rose-950/30 border border-rose-900/30'
                    : 'text-gray-400 hover:text-cyan-300 hover:bg-cyan-950/30 border border-transparent hover:border-cyan-500/30'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Quick actions (Cognitive Profile, Sound, Diagnostics) */}
        <div className="flex items-center space-x-2">
          {/* Cognitive Profile trigger */}
          <button
            id="nexus-profile-btn"
            onClick={() => {
              playClickSound();
              handleOpenProfileClick();
            }}
            className="px-2.5 py-1.5 bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 rounded text-xs text-cyan-300 hover:text-white flex items-center space-x-1.5 transition-colors cursor-pointer"
            title="Open Cognitive Profile"
          >
            <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">COGNITIVE PROFILE</span>
            {cognitiveProfileBadge !== undefined && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#00ff88]" />
            )}
          </button>

          {/* Sound Toggle */}
          <button
            id="nexus-sound-btn"
            onClick={handleSoundToggle}
            className={`p-1.5 border rounded transition-colors cursor-pointer ${
              soundOn
                ? 'border-cyan-500/50 text-cyan-300 bg-cyan-950/40'
                : 'border-gray-800 text-gray-600 hover:text-gray-400'
            }`}
            title={soundOn ? 'Sound FX Enabled' : 'Sound Muted'}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Diagnostics Reboot */}
          <button
            id="nexus-reboot-btn"
            onClick={() => {
              playClickSound();
              if (typeof onReboot === 'function') {
                onReboot();
              }
            }}
            className="p-1.5 border border-cyan-900/50 hover:border-cyan-500/60 rounded text-gray-400 hover:text-cyan-300 transition-colors cursor-pointer"
            title="Re-run Diagnostics Boot Sequence"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
