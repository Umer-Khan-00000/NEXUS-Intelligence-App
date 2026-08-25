import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Zap,
  Activity,
  Mic,
  Send,
  Atom,
  TrendingUp,
  Globe,
} from 'lucide-react';
import { SimulationState } from '../types';
import { playClickSound, playSuccessSound, speakText } from '../utils/audio';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  mass: number;
  trail: { x: number; y: number }[];
}

export const SimulationLab: React.FC = () => {
  const [domain, setDomain] = useState<'physics' | 'chemistry' | 'economics' | 'orbital'>('physics');
  const [commandInput, setCommandInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [simState, setSimState] = useState<SimulationState>({
    type: 'physics',
    gravity: 9.8,
    friction: 0.05,
    elasticity: 0.85,
    particleCount: 12,
    speed: 1.0,
    isPaused: false,
    activeCommandLog: ['Standard Earth gravity initialized (g = 9.8 m/s²)'],
    aiAnalysis:
      'Standard Earth gravity active. Objects exhibit quadratic vertical acceleration with kinetic-to-potential energy conservation along parabolic trajectories.',
  });

  const [energyTelemetry, setEnergyTelemetry] = useState<{
    kinetic: number;
    potential: number;
    total: number;
    velocityAvg: number;
  }>({ kinetic: 420, potential: 580, total: 1000, velocityAvg: 14.2 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animRef = useRef<number | null>(null);

  // Initialize particles
  useEffect(() => {
    const colors = ['#00f0ff', '#38bdf8', '#00ff88', '#a855f7', '#f59e0b', '#ec4899'];
    particlesRef.current = Array.from({ length: simState.particleCount }).map((_, i) => ({
      x: 100 + (i % 4) * 80 + Math.random() * 20,
      y: 50 + Math.floor(i / 4) * 60,
      vx: (Math.random() - 0.5) * 8,
      vy: Math.random() * 2,
      radius: 8 + Math.random() * 8,
      color: colors[i % colors.length],
      mass: 1 + Math.random() * 3,
      trail: [],
    }));
  }, [domain, simState.particleCount]);

  // Main Canvas Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = 420);

    const resizeHandler = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = 420;
    };
    window.addEventListener('resize', resizeHandler);

    let frameCount = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Background HUD grid in simulation view
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      let totalKinetic = 0;
      let totalPotential = 0;
      let sumVelocity = 0;

      const gFactor = (simState.gravity / 9.8) * 0.35 * simState.speed;
      const frictionFactor = 1 - simState.friction * 0.05;

      particlesRef.current.forEach((p) => {
        if (!simState.isPaused) {
          // Apply gravity
          p.vy += gFactor;

          // Apply air drag / friction
          p.vx *= frictionFactor;
          p.vy *= frictionFactor;

          // Update position
          p.x += p.vx * simState.speed;
          p.y += p.vy * simState.speed;

          // Floor and wall collisions with elasticity
          if (p.x - p.radius < 0) {
            p.x = p.radius;
            p.vx = -p.vx * simState.elasticity;
          } else if (p.x + p.radius > width) {
            p.x = width - p.radius;
            p.vx = -p.vx * simState.elasticity;
          }

          if (p.y - p.radius < 0) {
            p.y = p.radius;
            p.vy = -p.vy * simState.elasticity;
          } else if (p.y + p.radius > height - 10) {
            p.y = height - 10 - p.radius;
            p.vy = -p.vy * simState.elasticity;
            if (Math.abs(p.vy) < 0.2) p.vy = 0;
          }

          // Trail tracking
          if (frameCount % 2 === 0) {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 12) p.trail.shift();
          }
        }

        // Render motion trails
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
          }
          ctx.strokeStyle = p.color + '33';
          ctx.lineWidth = p.radius * 0.6;
          ctx.stroke();
        }

        // Draw particle body
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw velocity vector arrow
        if (Math.abs(p.vx) > 0.2 || Math.abs(p.vy) > 0.2) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 4, p.y + p.vy * 4);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Calculate Energy
        const vel = Math.hypot(p.vx, p.vy);
        const ke = 0.5 * p.mass * vel * vel * 20;
        const pe = p.mass * (simState.gravity) * Math.max(0, height - p.y) * 0.15;
        totalKinetic += ke;
        totalPotential += pe;
        sumVelocity += vel;
      });

      // Update telemetry state every 10 frames
      frameCount++;
      if (frameCount % 10 === 0) {
        setEnergyTelemetry({
          kinetic: Math.round(totalKinetic),
          potential: Math.round(totalPotential),
          total: Math.round(totalKinetic + totalPotential),
          velocityAvg: Number((sumVelocity / particlesRef.current.length).toFixed(1)),
        });
      }

      // Draw Floor line
      ctx.beginPath();
      ctx.moveTo(0, height - 10);
      ctx.lineTo(width, height - 10);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      animRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resizeHandler);
    };
  }, [simState]);

  // Execute natural language simulation command
  const handleExecuteCommand = async (cmdText: string) => {
    if (!cmdText.trim() || isProcessing) return;

    setIsProcessing(true);
    playClickSound(1000);

    try {
      const response = await fetch('/api/simulation-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: cmdText,
          currentState: simState,
        }),
      });

      const data = await response.json();
      playSuccessSound();

      setSimState((prev) => ({
        ...prev,
        gravity: data.gravity ?? prev.gravity,
        friction: data.friction ?? prev.friction,
        elasticity: data.elasticity ?? prev.elasticity,
        aiAnalysis: data.explanation,
        activeCommandLog: [
          `[${new Date().toTimeString().split(' ')[0]}] ${data.phenomenonTitle || cmdText}`,
          ...prev.activeCommandLog.slice(0, 3),
        ],
      }));

      // Speak AI explanation
      speakText(data.explanation);

      setIsProcessing(false);
      setCommandInput('');
    } catch (error) {
      console.error('Simulation command error:', error);
      setIsProcessing(false);
    }
  };

  const handleResetParticles = () => {
    playClickSound(800);
    const canvas = canvasRef.current;
    const width = canvas?.width || 700;
    particlesRef.current.forEach((p, i) => {
      p.x = 100 + (i % 4) * 80;
      p.y = 50 + Math.floor(i / 4) * 60;
      p.vx = (Math.random() - 0.5) * 8;
      p.vy = (Math.random() - 0.5) * 4;
      p.trail = [];
    });
  };

  return (
    <div
      id="nexus-simulation-lab"
      className="max-w-7xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-purple-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-purple-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Compass className="w-4 h-4 text-purple-400" />
            <span>FEATURE 05 // CONTINUOUS SIMULATION LAB</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            NATURAL LANGUAGE SIMULATION CORE
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Alter continuous differential equations and physics fields in real time via spoken or written commands.
          </p>
        </div>

        {/* Multi-Domain Mode Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 bg-black/60 border border-purple-950 p-1 rounded-lg text-xs">
          <button
            onClick={() => {
              setDomain('physics');
              setSimState((p) => ({ ...p, gravity: 9.8 }));
            }}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              domain === 'physics'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Physics
          </button>
          <button
            onClick={() => {
              setDomain('chemistry');
              setSimState((p) => ({ ...p, gravity: 2.0, speed: 1.8 }));
            }}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              domain === 'chemistry'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Chemistry
          </button>
          <button
            onClick={() => {
              setDomain('economics');
              setSimState((p) => ({ ...p, gravity: 5.0 }));
            }}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              domain === 'economics'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Economics
          </button>
          <button
            onClick={() => {
              setDomain('orbital');
              setSimState((p) => ({ ...p, gravity: 0.2, elasticity: 0.98 }));
            }}
            className={`px-2.5 py-1 rounded cursor-pointer transition-colors ${
              domain === 'orbital'
                ? 'bg-purple-600 text-white font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Orbital
          </button>
        </div>
      </div>

      {/* QUICK COMMAND CHIPS (Exact matches from prompt) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-500">Quick Commands:</span>
        <button
          onClick={() =>
            handleExecuteCommand('Show me what happens if gravity becomes twice as strong.')
          }
          className="px-3 py-1.5 bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 text-xs rounded-lg transition-colors cursor-pointer"
        >
          “Show me what happens if gravity becomes twice as strong”
        </button>

        <button
          onClick={() => handleExecuteCommand('Now remove gravity.')}
          className="px-3 py-1.5 bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 text-xs rounded-lg transition-colors cursor-pointer"
        >
          “Now remove gravity”
        </button>

        <button
          onClick={() => handleExecuteCommand('Simulate Lunar gravity (1.62 m/s²).')}
          className="px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 text-xs rounded-lg transition-colors cursor-pointer"
        >
          “Simulate Lunar gravity”
        </button>

        <button
          onClick={() => handleExecuteCommand('Increase friction to high viscous drag.')}
          className="px-3 py-1.5 bg-emerald-950/60 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-xs rounded-lg transition-colors cursor-pointer"
        >
          “High viscous drag”
        </button>

        <button
          onClick={() => handleExecuteCommand('Make collisions 100% super-elastic.')}
          className="px-3 py-1.5 bg-amber-950/60 hover:bg-amber-900/80 border border-amber-500/40 text-amber-300 text-xs rounded-lg transition-colors cursor-pointer"
        >
          “Super-elastic (e = 0.99)”
        </button>
      </div>

      {/* SIMULATION CANVAS & TELEMETRY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Interactive Canvas Viewport */}
        <div className="lg:col-span-8 bg-[#04020a] border border-purple-500/40 rounded-xl p-3 relative overflow-hidden backdrop-blur-md">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Top Canvas Bar Controls */}
          <div className="flex items-center justify-between mb-2 px-2 text-xs text-purple-300">
            <div className="flex items-center space-x-3">
              <span className="font-bold flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                <span>CONTINUOUS DIFFERENTIAL ENGINE</span>
              </span>
              <span className="text-gray-500">|</span>
              <span className="text-emerald-400 font-semibold">
                g = {simState.gravity.toFixed(2)} m/s²
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() =>
                  setSimState((p) => ({ ...p, isPaused: !p.isPaused }))
                }
                className="p-1 border border-purple-900 hover:border-purple-500 rounded text-gray-300 transition-colors cursor-pointer"
                title={simState.isPaused ? 'Resume' : 'Pause'}
              >
                {simState.isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleResetParticles}
                className="p-1 border border-purple-900 hover:border-purple-500 rounded text-gray-300 transition-colors cursor-pointer"
                title="Reset Particles"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Main Canvas Viewport */}
          <div className="relative w-full h-[420px] rounded-lg border border-purple-950/80 bg-black overflow-hidden flex items-center justify-center">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          {/* Dynamic AI Explanation Readout (Exact match to prompt) */}
          <div className="mt-3 bg-purple-950/30 border border-purple-500/30 rounded-lg p-3 text-xs text-gray-200">
            <div className="flex items-center space-x-2 text-purple-300 font-bold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>AI PHENOMENON ANALYSIS:</span>
            </div>
            <p className="leading-relaxed text-purple-100/90">{simState.aiAnalysis}</p>
          </div>
        </div>

        {/* Right 4 Cols: Live Kinetic / Potential Energy Graphs & Parameters */}
        <div className="lg:col-span-4 space-y-4">
          {/* Real-time Energy Telemetry */}
          <div className="bg-[#080312] border border-purple-500/30 rounded-lg p-4 relative backdrop-blur-md">
            <div className="hud-corner-tl" />
            <div className="hud-corner-tr" />
            <div className="hud-corner-bl" />
            <div className="hud-corner-br" />

            <div className="text-[10px] text-purple-400 font-bold tracking-widest uppercase mb-2">
              [ REAL-TIME ENERGY MATRIX ]
            </div>

            {/* Kinetic vs Potential Energy Bar */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-cyan-400 font-semibold">Kinetic Energy (½mv²):</span>
                  <span className="text-cyan-300 font-bold">{energyTelemetry.kinetic} J</span>
                </div>
                <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-cyan-950">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-200"
                    style={{
                      width: `${Math.min(
                        100,
                        (energyTelemetry.kinetic / (energyTelemetry.total || 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-400 font-semibold">Potential Energy (mgh):</span>
                  <span className="text-emerald-300 font-bold">{energyTelemetry.potential} J</span>
                </div>
                <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-emerald-950">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-200"
                    style={{
                      width: `${Math.min(
                        100,
                        (energyTelemetry.potential / (energyTelemetry.total || 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-purple-950 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="bg-black/50 p-2 rounded border border-purple-900/40">
                  <div className="text-[10px] text-gray-400">AVG VELOCITY</div>
                  <div className="text-base font-bold text-purple-300">
                    {energyTelemetry.velocityAvg} m/s
                  </div>
                </div>
                <div className="bg-black/50 p-2 rounded border border-purple-900/40">
                  <div className="text-[10px] text-gray-400">TOTAL SYSTEM E</div>
                  <div className="text-base font-bold text-white">
                    {energyTelemetry.total} J
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Physical Parameter Sliders */}
          <div className="bg-[#080312] border border-purple-500/30 rounded-lg p-4 space-y-3">
            <div className="text-[10px] text-purple-400 font-bold tracking-widest uppercase">
              [ CONTINUOUS PARAMETER COUPLING ]
            </div>

            {/* Gravity Slider */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Gravity Acceleration:</span>
                <span className="text-purple-300 font-bold">{simState.gravity} m/s²</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="0.5"
                value={simState.gravity}
                onChange={(e) =>
                  setSimState((p) => ({ ...p, gravity: parseFloat(e.target.value) }))
                }
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Elasticity Slider */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Restitution / Elasticity ($e$):</span>
                <span className="text-purple-300 font-bold">{simState.elasticity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={simState.elasticity}
                onChange={(e) =>
                  setSimState((p) => ({ ...p, elasticity: parseFloat(e.target.value) }))
                }
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>

            {/* Friction Slider */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Viscous Drag ($\mu$):</span>
                <span className="text-purple-300 font-bold">{simState.friction.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={simState.friction}
                onChange={(e) =>
                  setSimState((p) => ({ ...p, friction: parseFloat(e.target.value) }))
                }
                className="w-full accent-purple-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Command Prompt Bar */}
      <div className="flex items-center space-x-2 bg-black/70 border border-purple-500/40 rounded-lg p-2 backdrop-blur-md">
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleExecuteCommand(commandInput)}
          placeholder="Speak or type simulation change (e.g. 'Show me what happens if gravity becomes twice as strong')..."
          className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
        />
        <button
          onClick={() => handleExecuteCommand(commandInput)}
          disabled={!commandInput.trim() || isProcessing}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-extrabold text-xs tracking-wider rounded transition-colors flex items-center space-x-1.5 cursor-pointer"
        >
          <span>SIMULATE</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
