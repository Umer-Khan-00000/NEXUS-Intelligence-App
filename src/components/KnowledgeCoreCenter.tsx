import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Eye,
  Compass,
  Mic,
  Share2,
  ShieldAlert,
  Zap,
  Globe,
  Radio,
} from 'lucide-react';
import { ActiveTab } from '../types';
import { playClickSound, playAlertSound } from '../utils/audio';

interface KnowledgeCoreCenterProps {
  onSelectEnvironment?: (tab: ActiveTab) => void;
  onSelectSector?: (tab: ActiveTab) => void;
  documentCount?: number;
  weaknessCount?: number;
}

interface EnvNode {
  id: ActiveTab;
  name: string;
  sublabel: string;
  angle: number; // in degrees for radial layout
  color: string;
  glowClass: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  stat: string;
}

export const KnowledgeCoreCenter: React.FC<KnowledgeCoreCenterProps> = ({
  onSelectEnvironment,
  onSelectSector,
  weaknessCount = 3,
}) => {
  const [hoveredNode, setHoveredNode] = useState<ActiveTab | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const envNodes: EnvNode[] = [
    {
      id: 'learn',
      name: 'LEARN',
      sublabel: 'DROP KNOWLEDGE MATRIX',
      angle: 270, // Top
      color: '#00f0ff',
      glowClass: 'border-cyan-400 text-cyan-300 hover:bg-cyan-950/60 shadow-[0_0_20px_rgba(0,240,255,0.3)]',
      icon: Sparkles,
      description: 'Ingest raw documents/PDFs. Live concept decomposition, graph extraction, and gap identification.',
      stat: '47 Pages • 312 Concepts',
    },
    {
      id: 'vision',
      name: 'ANALYZE',
      sublabel: 'SCAN REALITY VISION',
      angle: 330, // Top-Right
      color: '#38bdf8',
      glowClass: 'border-sky-400 text-sky-300 hover:bg-sky-950/60 shadow-[0_0_20px_rgba(56,189,248,0.3)]',
      icon: Eye,
      description: 'Multimodal spatial scanner. Decompose real-world objects into hierarchical hardware & subsystem trees.',
      stat: '99.4% Optical Confidence',
    },
    {
      id: 'simulate',
      name: 'SIMULATE',
      sublabel: 'PHYSICS & MULTI-SYSTEM',
      angle: 30, // Bottom-Right
      color: '#a855f7',
      glowClass: 'border-purple-400 text-purple-300 hover:bg-purple-950/60 shadow-[0_0_20px_rgba(168,85,247,0.3)]',
      icon: Compass,
      description: 'Continuous physics & system simulation. Alter gravity, friction, and variables with verbal commands.',
      stat: 'Gravity 9.8 m/s² • Live Canvas',
    },
    {
      id: 'voice',
      name: 'DEBATE',
      sublabel: 'VOICE INTELLIGENCE CORE',
      angle: 90, // Bottom
      color: '#00ff88',
      glowClass: 'border-emerald-400 text-emerald-300 hover:bg-emerald-950/60 shadow-[0_0_20px_rgba(0,255,136,0.3)]',
      icon: Mic,
      description: 'Spoken dialectic reasoning. Adaptive explanation levels (10yo → University) and problem generation.',
      stat: 'Realtime Spectral Voice',
    },
    {
      id: 'graph',
      name: 'CREATE',
      sublabel: 'KNOWLEDGE GRAPH ENGINE',
      angle: 150, // Bottom-Left
      color: '#eab308',
      glowClass: 'border-amber-400 text-amber-300 hover:bg-amber-950/60 shadow-[0_0_20px_rgba(234,179,8,0.3)]',
      icon: Share2,
      description: 'Interactive topological concept graph. Inspect nodes, explore relationships, and generate links.',
      stat: '86 Active Synapses',
    },
    {
      id: 'exam',
      name: 'TEST',
      sublabel: 'PROFESSOR ASSESSMENT',
      angle: 210, // Top-Left
      color: '#ff2a5f',
      glowClass: 'border-rose-500 text-rose-300 hover:bg-rose-950/70 shadow-[0_0_25px_rgba(255,42,95,0.4)]',
      icon: ShieldAlert,
      description: 'Hostile examination mode. Dynamic difficulty scaling, cognitive pattern detection, auto-interventions.',
      stat: `Red Alert • ${weaknessCount} Patterns Tracked`,
    },
  ];

  // Animated 3D particle background for the core
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 650);

    const resizeHandler = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', resizeHandler);

    // Particle nodes
    const particleCount = 50;
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: (Math.random() - 0.5) * 350,
      y: (Math.random() - 0.5) * 350,
      z: (Math.random() - 0.5) * 350,
      radius: Math.random() * 2 + 1,
      speedX: (Math.random() - 0.5) * 0.015,
      speedY: (Math.random() - 0.5) * 0.015,
      speedZ: (Math.random() - 0.5) * 0.015,
    }));

    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      angle += 0.008;

      // Draw subtle orbital rings
      const radiusX = Math.min(width, height) * 0.38;
      const radiusY = Math.min(width, height) * 0.28;

      ctx.save();
      ctx.translate(cx, cy);

      // Primary elliptical orbit track
      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Second inclined orbit
      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX * 0.85, radiusY * 0.85, Math.PI / 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 3D Particles rotation
      particles.forEach((p, idx) => {
        // Rotate around Y and X
        const cosY = Math.cos(angle);
        const sinY = Math.sin(angle);
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;

        const cosX = Math.cos(angle * 0.7);
        const sinX = Math.sin(angle * 0.7);
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        const fov = 400;
        const scale = fov / (fov + z2 + 200);
        const px = x1 * scale;
        const py = y2 * scale;

        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.5, p.radius * scale), 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(0, 240, 255, 0.7)' : 'rgba(0, 255, 136, 0.6)';
        ctx.fill();

        // Connect nearby particles with faint lines
        particles.slice(idx + 1, idx + 4).forEach((p2) => {
          const x1b = p2.x * cosY - p2.z * sinY;
          const z1b = p2.z * cosY + p2.x * sinY;
          const y2b = p2.y * cosX - z1b * sinX;
          const z2b = z1b * cosX + p2.y * sinX;
          const scale2 = fov / (fov + z2b + 200);
          const px2 = x1b * scale2;
          const py2 = y2b * scale2;

          const dist = Math.hypot(px - px2, py - py2);
          if (dist < 70) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px2, py2);
            ctx.strokeStyle = `rgba(0, 240, 255, ${0.15 * (1 - dist / 70)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeHandler);
    };
  }, []);

  const handleSelect = (tab: ActiveTab) => {
    if (tab === 'exam' || tab === 'test') {
      playAlertSound();
    } else {
      playClickSound(1100);
    }
    if (typeof onSelectEnvironment === 'function') {
      onSelectEnvironment(tab);
    }
    if (typeof onSelectSector === 'function') {
      onSelectSector(tab);
    }
  };

  return (
    <div
      id="nexus-knowledge-core"
      className="relative w-full min-h-[calc(100vh-65px)] flex flex-col items-center justify-center p-4 sm:p-8 font-mono select-none overflow-hidden"
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 nexus-radial-glow pointer-events-none" />
      <div className="absolute inset-0 nexus-grid-bg opacity-20 pointer-events-none" />

      {/* Top Banner Status */}
      <div className="relative z-10 text-center mb-6 max-w-2xl">
        <div className="inline-flex items-center space-x-2 bg-cyan-950/40 border border-cyan-500/30 px-4 py-1.5 rounded-full text-xs text-cyan-300 mb-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-bold tracking-widest">KNOWLEDGE CORE: ACTIVE</span>
          <span className="text-cyan-600">|</span>
          <span className="text-gray-400">SELECT OPERATING ENVIRONMENT</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider text-white">
          AI INTELLIGENCE INTERFACE
        </h2>
        <p className="text-xs text-gray-400 mt-1 max-w-lg mx-auto">
          Six interconnected environments powered by Gemini neural matrix. Drop data, scan reality, run physics, debate concepts, or enter rigorous assessment.
        </p>
      </div>

      {/* 3D Knowledge Core & Radial Nodes Arena */}
      <div className="relative w-full max-w-4xl h-[480px] sm:h-[540px] flex items-center justify-center">
        {/* Background Canvas for 3D hologram matrix */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
        />

        {/* CENTER KNOWLEDGE CORE ORB */}
        <motion.div
          id="nexus-center-core"
          className="relative z-10 flex flex-col items-center justify-center cursor-pointer group"
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          onClick={() => handleSelect('learn')}
        >
          {/* Outer Gyro Ring */}
          <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border-2 border-dashed border-cyan-500/30 group-hover:border-cyan-400/80 flex items-center justify-center transition-all duration-500 shadow-[0_0_40px_rgba(0,240,255,0.15)] group-hover:shadow-[0_0_60px_rgba(0,240,255,0.4)]">
            {/* Inner Ring */}
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-cyan-400/40 bg-[#061021]/80 backdrop-blur-md flex flex-col items-center justify-center p-3 relative overflow-hidden group-hover:border-cyan-300">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 pointer-events-none" />

              {/* Core Icon & Readout */}
              <Zap className="w-7 h-7 text-cyan-300 animate-pulse mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-xs sm:text-sm font-extrabold tracking-widest text-cyan-200 text-center">
                KNOWLEDGE
              </span>
              <span className="text-[10px] tracking-widest text-cyan-400 font-semibold -mt-0.5">
                CORE
              </span>

              <div className="mt-2 text-[9px] text-cyan-500/80 tracking-wider text-center">
                SYNAPSE MATRIX
              </div>
            </div>
          </div>
        </motion.div>

        {/* ORBITING ENVIRONMENT NODES (6 Environments) */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          {envNodes.map((node) => {
            const isHovered = hoveredNode === node.id;
            const Icon = node.icon;
            const isExam = node.id === 'exam';

            // Calculate radial coordinates
            const rad = (node.angle * Math.PI) / 180;
            // Responsive radius for layout
            const radius = typeof window !== 'undefined' && window.innerWidth < 640 ? 150 : 210;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <motion.div
                key={node.id}
                id={`nexus-core-node-${node.id}`}
                className="absolute pointer-events-auto"
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: isHovered ? 1.1 : 1 }}
                transition={{ duration: 0.3 }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                onClick={() => handleSelect(node.id)}
              >
                <div
                  className={`w-28 sm:w-36 p-2.5 sm:p-3 rounded-lg border bg-[#050b18]/90 backdrop-blur-md flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 relative group ${node.glowClass}`}
                >
                  <div className="hud-corner-tl" />
                  <div className="hud-corner-tr" />
                  <div className="hud-corner-bl" />
                  <div className="hud-corner-br" />

                  <div className="flex items-center space-x-1.5 mb-1">
                    <Icon className="w-4 h-4" />
                    <span className="text-xs sm:text-sm font-extrabold tracking-wider">
                      {node.name}
                    </span>
                  </div>

                  <span className="text-[9px] text-gray-400 tracking-wider truncate max-w-full">
                    {node.sublabel}
                  </span>

                  {isExam && (
                    <span className="mt-1 text-[8px] bg-rose-950 text-rose-300 border border-rose-600/50 px-1 rounded uppercase font-bold animate-pulse">
                      ALERT
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Hover Information / Tactical Telemetry HUD */}
      <div className="relative z-10 w-full max-w-3xl mt-4 bg-black/60 border border-cyan-950 rounded-lg p-3 sm:p-4 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-left">
          <div className="w-9 h-9 rounded bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
            {hoveredNode ? (
              <Radio className="w-5 h-5 animate-pulse text-cyan-300" />
            ) : (
              <Globe className="w-5 h-5 text-cyan-400" />
            )}
          </div>
          <div>
            <div className="text-xs font-bold text-cyan-300 tracking-wider">
              {hoveredNode
                ? `ACTIVE INSPECTION: ${envNodes.find((n) => n.id === hoveredNode)?.name}`
                : 'INTELLIGENCE READY: SELECT ANY ENVIRONMENT'}
            </div>
            <div className="text-[11px] text-gray-400 max-w-md">
              {hoveredNode
                ? envNodes.find((n) => n.id === hoveredNode)?.description
                : 'Click any node around the Knowledge Core or use top navigation to enter.'}
            </div>
          </div>
        </div>

        {/* Quick Launch Button */}
        {hoveredNode && (
          <button
            onClick={() => handleSelect(hoveredNode)}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs tracking-widest rounded transition-all cursor-pointer glow-cyan"
          >
            ENTER {envNodes.find((n) => n.id === hoveredNode)?.name} →
          </button>
        )}
      </div>
    </div>
  );
};
