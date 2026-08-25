import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { playBootSound, playSystemReadyTick } from '../utils/audio';

interface BootSequenceProps {
  onComplete?: () => void;
  onBootComplete?: () => void;
}

interface BootItem {
  name: string;
  subsystem: string;
  delay: number;
}

const BOOT_ITEMS: BootItem[] = [
  { name: 'VISION ENGINE', subsystem: 'Spatial Tensor Optics', delay: 1400 },
  { name: 'KNOWLEDGE ENGINE', subsystem: 'Neural Graph Vector Space', delay: 2000 },
  { name: 'REASONING ENGINE', subsystem: 'Gemini 3.7 Matrix', delay: 2600 },
  { name: 'VOICE ENGINE', subsystem: 'Spectral Audio Synthesizer', delay: 3200 },
  { name: 'MEMORY ENGINE', subsystem: 'Episodic Cognitive Retention', delay: 3800 },
  { name: 'SIMULATION ENGINE', subsystem: 'Continuous Physics Core', delay: 4400 },
];

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete, onBootComplete }) => {
  const [phase, setPhase] = useState<'dot' | 'title' | 'systems' | 'ready'>('dot');
  const [bootedIndex, setBootedIndex] = useState<number>(-1);

  const handleFinish = () => {
    if (typeof onComplete === 'function') {
      onComplete();
    }
    if (typeof onBootComplete === 'function') {
      onBootComplete();
    }
  };

  useEffect(() => {
    // 1. Initial glowing dot
    const t1 = setTimeout(() => {
      setPhase('title');
      playBootSound();
    }, 1000);

    // 2. Title and subtitle
    const t2 = setTimeout(() => {
      setPhase('systems');
    }, 1600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'systems') return;

    BOOT_ITEMS.forEach((item, index) => {
      setTimeout(() => {
        setBootedIndex(index);
        playSystemReadyTick();
        if (index === BOOT_ITEMS.length - 1) {
          setTimeout(() => {
            setPhase('ready');
            setTimeout(handleFinish, 800);
          }, 600);
        }
      }, item.delay);
    });
  }, [phase, onComplete, onBootComplete]);

  return (
    <div
      id="nexus-boot-container"
      className="fixed inset-0 bg-[#030712] text-white flex flex-col items-center justify-center z-50 overflow-hidden font-mono select-none"
    >
      {/* Background Matrix Grid */}
      <div className="absolute inset-0 nexus-grid-bg opacity-30 pointer-events-none" />
      <div className="absolute inset-0 nexus-scanlines opacity-40 pointer-events-none" />

      {/* Skip Button */}
      <button
        id="nexus-skip-boot-btn"
        onClick={() => {
          playBootSound();
          handleFinish();
        }}
        className="absolute top-6 right-8 text-xs tracking-widest text-cyan-400/60 hover:text-cyan-300 border border-cyan-500/20 hover:border-cyan-500/50 px-3 py-1.5 rounded transition-colors"
      >
        [ SKIP SEQUENCE ]
      </button>

      <div className="relative flex flex-col items-center max-w-lg w-full px-6">
        <AnimatePresence mode="wait">
          {phase === 'dot' && (
            <motion.div
              key="dot"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [1, 1.8, 1], opacity: [0.4, 1, 0.4] }}
              exit={{ scale: 3, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              className="w-4 h-4 rounded-full bg-cyan-400 shadow-[0_0_25px_#00f0ff]"
            />
          )}

          {(phase === 'title' || phase === 'systems' || phase === 'ready') && (
            <motion.div
              key="main-boot"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center"
            >
              {/* Pulsing Core Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
                className="w-20 h-20 rounded-full border border-dashed border-cyan-500/40 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(0,240,255,0.15)]"
              >
                <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-cyan-300 shadow-[0_0_10px_#00f0ff]" />
                </div>
              </motion.div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-[0.4em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-cyan-400 glow-text-cyan text-center">
                N E X U S
              </h1>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm tracking-[0.25em] text-cyan-400/80 mt-3 uppercase">
                `INITIALIZING INTELLIGENCE ENGINE...`
              </p>

              {/* Boot Checklist */}
              <div className="w-full mt-8 bg-black/60 border border-cyan-500/30 rounded-lg p-5 backdrop-blur-md relative shadow-[0_0_30px_rgba(0,240,255,0.08)]">
                <div className="hud-corner-tl" />
                <div className="hud-corner-tr" />
                <div className="hud-corner-bl" />
                <div className="hud-corner-br" />

                <div className="space-y-2.5">
                  {BOOT_ITEMS.map((item, idx) => {
                    const isBooted = idx <= bootedIndex;
                    const isCurrent = idx === bootedIndex + 1;

                    return (
                      <div
                        key={item.name}
                        className="flex items-center justify-between text-xs sm:text-sm py-0.5 border-b border-cyan-900/30 last:border-0"
                      >
                        <div className="flex items-center space-x-3">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isBooted
                                ? 'bg-emerald-400 shadow-[0_0_8px_#00ff88]'
                                : isCurrent
                                ? 'bg-cyan-400 animate-ping'
                                : 'bg-gray-700'
                            }`}
                          />
                          <span className={isBooted ? 'text-gray-200 font-semibold tracking-wider' : 'text-gray-500'}>
                            {item.name}
                          </span>
                        </div>

                        <div className="flex items-center space-x-4">
                          <span className="text-[10px] text-gray-500 hidden sm:inline-block">
                            [{item.subsystem}]
                          </span>
                          <span
                            className={`font-bold text-sm ${
                              isBooted
                                ? 'text-emerald-400'
                                : isCurrent
                                ? 'text-cyan-400 animate-pulse'
                                : 'text-gray-700'
                            }`}
                          >
                            {isBooted ? '✓' : isCurrent ? '...' : '○'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-gray-900 h-1.5 rounded-full mt-5 overflow-hidden border border-cyan-900/50">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                    initial={{ width: '0%' }}
                    animate={{ width: `${((bootedIndex + 1) / BOOT_ITEMS.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {phase === 'ready' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 text-emerald-400 text-xs tracking-widest uppercase font-bold flex items-center space-x-2"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>ALL NEURAL SUBSYSTEMS ONLINE • ENTERING HUD</span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
