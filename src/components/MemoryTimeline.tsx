import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Sparkles,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Award,
  Zap,
  Clock,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { UserLearningProfile, MemoryEvent } from '../types';
import { playClickSound, playSuccessSound, speakText } from '../utils/audio';

export const MemoryTimeline: React.FC = () => {
  const [profile, setProfile] = useState<UserLearningProfile>({
    studentName: 'Cadet Scholar',
    cognitiveStyle: 'Visual-Kinesthetic Spatial Modeling',
    visualAffinity: 94,
    formulaAffinity: 62,
    retentionScore: 89,
    insights:
      '“You understand concepts quickly through visual simulations rather than formulas.”',
    timeline: [
      {
        id: 'ev-1',
        dayLabel: 'Day 1',
        date: '2026-08-20',
        event: 'Struggled with Vectors',
        category: 'struggle',
        detail: 'Directional unit vectors and sign conventions in multi-dimensional coordinate frames.',
      },
      {
        id: 'ev-2',
        dayLabel: 'Day 2',
        date: '2026-08-21',
        event: 'Mastered Kinematics',
        category: 'mastery',
        detail: '100% accuracy on quadratic displacement equations and projectile trajectories.',
      },
      {
        id: 'ev-3',
        dayLabel: 'Day 3',
        date: '2026-08-22',
        event: 'Confusion on Torque',
        category: 'struggle',
        detail: 'Moment arm cross products (τ = r × F) and rotational equilibrium balance points.',
      },
      {
        id: 'ev-4',
        dayLabel: 'Day 4',
        date: '2026-08-23',
        event: 'Solved 12 difficult problems',
        category: 'achievement',
        detail: 'Completed advanced Professor-Level exam challenges with dynamic difficulty at Level 9.',
      },
      {
        id: 'ev-5',
        dayLabel: 'Day 5',
        date: '2026-08-24',
        event: 'Real-time Simulation Synthesis',
        category: 'insight',
        detail: 'Direct natural language modulation of gravitational differential equations.',
      },
    ],
  });

  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncMemory = () => {
    setIsSyncing(true);
    playClickSound();

    setTimeout(() => {
      setIsSyncing(false);
      playSuccessSound();
      speakText(profile.insights);
    }, 800);
  };

  const getEventBadge = (category: MemoryEvent['category']) => {
    switch (category) {
      case 'mastery':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/50';
      case 'struggle':
        return 'bg-rose-950 text-rose-300 border-rose-500/50';
      case 'achievement':
        return 'bg-amber-950 text-amber-300 border-amber-500/50';
      case 'insight':
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/50';
      default:
        return 'bg-gray-900 text-gray-300 border-gray-700';
    }
  };

  return (
    <div
      id="nexus-memory-timeline"
      className="max-w-6xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-teal-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-teal-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Brain className="w-4 h-4 text-teal-400" />
            <span>FEATURE 07 // PERSISTENT COGNITIVE MEMORY</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            AI LEARNING RECOLLECTION
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            NEXUS maintains a longitudinal psychological model of how your brain absorbs, retains, and masters concepts.
          </p>
        </div>

        <button
          onClick={handleSyncMemory}
          disabled={isSyncing}
          className="px-3.5 py-2 bg-teal-950/80 hover:bg-teal-900 border border-teal-500/50 text-teal-300 text-xs font-bold rounded flex items-center space-x-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(45,212,191,0.2)]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>SYNCHRONIZE MEMORY MATRIX</span>
        </button>
      </div>

      {/* GIANT COGNITIVE INSIGHT BANNER (Exact Match to Prompt) */}
      <div className="bg-[#031517] border-2 border-teal-500/60 rounded-xl p-6 relative overflow-hidden backdrop-blur-md glow-cyan">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        <div className="flex items-center space-x-2 text-teal-400 text-xs font-black tracking-widest uppercase mb-2">
          <Sparkles className="w-4 h-4 text-teal-400" />
          <span>AI SYNTACTIC DEDUCTION:</span>
        </div>

        <div className="text-lg sm:text-2xl font-black text-white italic tracking-wide">
          {profile.insights}
        </div>

        <p className="text-xs text-teal-300/80 mt-2">
          Primary Learning Modality: <strong className="text-white">{profile.cognitiveStyle}</strong> (Visual Simulation vs Symbolic Derivation).
        </p>
      </div>

      {/* COGNITIVE MODALITY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#050f1d] border border-cyan-900/50 rounded-lg p-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Visual / Spatial Affinity:</span>
            <span className="text-cyan-300 font-bold">{profile.visualAffinity}%</span>
          </div>
          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-cyan-950">
            <div
              className="h-full bg-cyan-400"
              style={{ width: `${profile.visualAffinity}%` }}
            />
          </div>
          <div className="text-[10px] text-gray-500 mt-2">
            Excels with dynamic 3D physics manifolds & interactive node graphs.
          </div>
        </div>

        <div className="bg-[#050f1d] border border-cyan-900/50 rounded-lg p-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Formula / Symbolic Affinity:</span>
            <span className="text-purple-300 font-bold">{profile.formulaAffinity}%</span>
          </div>
          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-purple-950">
            <div
              className="h-full bg-purple-400"
              style={{ width: `${profile.formulaAffinity}%` }}
            />
          </div>
          <div className="text-[10px] text-gray-500 mt-2">
            Benefits from visual intuition before rigorous mathematical tensor notation.
          </div>
        </div>

        <div className="bg-[#050f1d] border border-cyan-900/50 rounded-lg p-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Longitudinal Retention:</span>
            <span className="text-emerald-300 font-bold">{profile.retentionScore}%</span>
          </div>
          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-emerald-950">
            <div
              className="h-full bg-emerald-400"
              style={{ width: `${profile.retentionScore}%` }}
            />
          </div>
          <div className="text-[10px] text-gray-500 mt-2">
            High concept durability after active simulation interactions.
          </div>
        </div>
      </div>

      {/* LONGITUDINAL TIMELINE (Exact match to prompt) */}
      <div className="bg-[#040d16] border border-teal-500/30 rounded-xl p-6 relative">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        <div className="flex items-center space-x-2 text-teal-400 text-xs font-bold tracking-widest uppercase mb-6">
          <Calendar className="w-4 h-4 text-teal-400" />
          <span>LONGITUDINAL RECOLLECTION LOG</span>
        </div>

        <div className="relative pl-6 sm:pl-8 border-l-2 border-teal-500/30 space-y-6">
          {profile.timeline.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="relative group"
            >
              {/* Timeline Marker Dot */}
              <div className="absolute -left-[31px] sm:-left-[39px] top-1 w-4 h-4 rounded-full bg-black border-2 border-teal-400 group-hover:bg-teal-400 group-hover:scale-125 transition-all shadow-[0_0_10px_#2dd4bf]" />

              <div className="bg-black/50 border border-teal-950/80 hover:border-teal-500/40 rounded-lg p-4 transition-all space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black text-teal-300">{event.dayLabel}:</span>
                    <span className="text-sm font-bold text-white">{event.event}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getEventBadge(
                        event.category
                      )}`}
                    >
                      {event.category}
                    </span>
                    <span className="text-[10px] text-gray-500">{event.date}</span>
                  </div>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed">{event.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
