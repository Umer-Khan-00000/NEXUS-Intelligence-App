import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Eye,
  Camera,
  Upload,
  Layers,
  Crosshair,
  ZoomIn,
  Cpu,
  Thermometer,
  Sparkles,
  ShieldCheck,
  Maximize2,
} from 'lucide-react';
import { VisionScanResult, VisionComponent } from '../types';
import { playScanSound, playClickSound, playSuccessSound } from '../utils/audio';

interface VisionScannerProps {
  onInspectSubsystem?: (component: VisionComponent) => void;
}

export const VisionScanner: React.FC<VisionScannerProps> = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<VisionScanResult | null>(null);
  const [selectedComponentId, setSelectedComponentId] = useState<string>('keyboard');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [imageSrc, setImageSrc] = useState<string>('/sample-computer.jpg');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Preset sample objects for quick test
  const samplePresets = [
    {
      id: 'computer',
      label: 'Precision Workstation',
      category: 'Computing Hardware',
    },
    {
      id: 'microscope',
      label: 'Confocal Optics Rig',
      category: 'Laboratory Sensor',
    },
    {
      id: 'drone',
      label: 'Autonomous Quad-Rotor',
      category: 'Robotic Aerospace',
    },
  ];

  useEffect(() => {
    // Auto-scan default sample on mount
    handleScanReality('computer');
  }, []);

  const handleScanReality = async (sampleType?: string, customImageBase64?: string) => {
    setIsScanning(true);
    setSelectedComponentId('keyboard');
    playScanSound();

    try {
      const response = await fetch('/api/scan-vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sampleType: sampleType || 'computer',
          imageBase64: customImageBase64,
        }),
      });

      const data: VisionScanResult = await response.json();
      setTimeout(() => {
        setScanResult(data);
        setIsScanning(false);
        playSuccessSound();
      }, 700);
    } catch (error) {
      console.error('Vision scan error:', error);
      setIsScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setImageSrc(base64);
        handleScanReality('custom', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectedComponent = scanResult?.hierarchy.find((c) => c.id === selectedComponentId);

  return (
    <div
      id="nexus-vision-scanner"
      className="max-w-7xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-cyan-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-sky-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Eye className="w-4 h-4 text-sky-400" />
            <span>FEATURE 02 // SPATIAL REALITY SCANNER</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            VISION MODE & DECOMPOSITION
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Capture or upload any real-world device to automatically identify and zoom into structural subcomponents.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <button
            id="nexus-scan-reality-btn"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-gradient-to-r from-sky-500 to-cyan-400 text-black font-extrabold text-xs tracking-widest rounded flex items-center space-x-2 shadow-[0_0_20px_rgba(56,189,248,0.4)] hover:brightness-110 transition-all cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>SCAN REALITY</span>
          </button>

          <button
            onClick={() => handleScanReality('computer')}
            className="px-3 py-2 bg-sky-950/60 hover:bg-sky-900/60 border border-sky-500/40 text-sky-300 text-xs rounded transition-colors cursor-pointer"
          >
            Sample Computer
          </button>
        </div>
      </div>

      {/* MAIN SCANNER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Cols: Structural Hierarchy Tree */}
        <div className="lg:col-span-4 bg-[#050b18] border border-cyan-500/30 rounded-lg p-4 sm:p-5 relative flex flex-col justify-between">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          <div>
            <div className="flex items-center justify-between border-b border-cyan-900/50 pb-2.5 mb-3">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span className="text-xs font-bold tracking-widest text-sky-300">
                  OBJECT IDENTIFIED
                </span>
              </div>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30 font-semibold">
                CONFIDENCE 99.4%
              </span>
            </div>

            <div className="text-lg font-extrabold text-white mb-3">
              {scanResult?.detectedObject || 'Precision Computer'}
            </div>

            {/* Tree Hierarchy (Exact visual matching prompt) */}
            <div className="bg-black/50 border border-cyan-950 p-3.5 rounded-lg space-y-1 text-xs">
              <div className="text-gray-400 font-bold mb-2 flex items-center space-x-1.5">
                <span className="w-2 h-2 bg-sky-400 rounded-full" />
                <span>{scanResult?.detectedObject || 'Computer Hardware'}</span>
              </div>

              {scanResult?.hierarchy.map((comp, idx, arr) => {
                const isSelected = selectedComponentId === comp.id;
                const isLast = idx === arr.length - 1;
                const prefix = isLast ? '└──' : '├──';

                return (
                  <button
                    key={comp.id}
                    id={`vision-component-${comp.id}`}
                    onClick={() => {
                      playClickSound(850 + idx * 80);
                      setSelectedComponentId(comp.id);
                    }}
                    className={`w-full text-left py-1.5 px-2 rounded font-mono flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500 text-black font-bold shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                        : 'text-gray-300 hover:text-sky-300 hover:bg-sky-950/30'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className={isSelected ? 'text-black font-bold' : 'text-gray-500'}>
                        {prefix}
                      </span>
                      <span>{comp.name}</span>
                    </div>

                    <span
                      className={`text-[10px] px-1 rounded ${
                        isSelected ? 'bg-black text-sky-300 font-bold' : 'text-gray-500'
                      }`}
                    >
                      {comp.confidence}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sensor Diagnostics */}
          {scanResult && (
            <div className="mt-4 pt-3 border-t border-cyan-950 text-[11px] space-y-1.5 text-gray-400">
              <div className="flex justify-between">
                <span>SENSOR RESOLUTION:</span>
                <span className="text-sky-300">{scanResult.sensorReadings.resolution}</span>
              </div>
              <div className="flex justify-between">
                <span>MATERIAL COMPOSITION:</span>
                <span className="text-gray-200">{scanResult.sensorReadings.materialEstimate}</span>
              </div>
              <div className="flex justify-between">
                <span>THERMAL SIGNATURE:</span>
                <span className="text-emerald-400">{scanResult.sensorReadings.temperatureRisk}</span>
              </div>
            </div>
          )}
        </div>

        {/* Center 5 Cols: Tactical HUD Viewport with Bounding Boxes */}
        <div className="lg:col-span-5 bg-black/80 border border-cyan-500/40 rounded-lg p-3 relative overflow-hidden flex flex-col items-center justify-center min-h-[380px]">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Top HUD bar inside viewport */}
          <div className="absolute top-2 left-3 right-3 flex items-center justify-between z-20 text-[10px] text-sky-400/80">
            <div className="flex items-center space-x-2">
              <Crosshair className="w-3.5 h-3.5 animate-spin" />
              <span>OPTICAL SENSOR ACTIVE</span>
            </div>
            <span>FOV: 84° • ZOOM: {selectedComponent ? '2.4x [LOCKED]' : '1.0x'}</span>
          </div>

          {/* Simulated Realistic Computer / Device Canvas Graphic */}
          <div className="relative w-full h-[320px] rounded border border-sky-950 bg-gradient-to-b from-gray-950 via-[#060e1d] to-black flex items-center justify-center overflow-hidden">
            {/* Ambient Scan Grid */}
            <div className="absolute inset-0 nexus-grid-bg opacity-30" />

            {/* Scanning Laser Beam */}
            {isScanning && (
              <motion.div
                className="absolute inset-x-0 h-1.5 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_20px_#38bdf8] z-30 pointer-events-none"
                initial={{ top: '0%' }}
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}
              />
            )}

            {/* Rendered Computer Architecture Visual */}
            <div className="relative w-[280px] h-[220px] bg-slate-900 border border-slate-700 rounded-lg shadow-2xl flex flex-col items-center justify-between p-2">
              {/* Display Screen */}
              <div
                onClick={() => setSelectedComponentId('display')}
                className={`w-full h-24 rounded border flex flex-col items-center justify-center p-2 cursor-pointer transition-all duration-300 ${
                  selectedComponentId === 'display'
                    ? 'border-sky-400 bg-sky-950/80 glow-cyan scale-105 z-20'
                    : 'border-slate-700 bg-slate-950/70 hover:border-sky-500/50'
                }`}
              >
                <div className="w-full h-full bg-[#030816] rounded border border-cyan-900/50 flex items-center justify-center">
                  <span className="text-[10px] text-sky-400 font-bold">120Hz MATRIX DISPLAY</span>
                </div>
              </div>

              {/* Lower Deck: Keyboard & Trackpad */}
              <div className="w-full bg-slate-950 rounded border border-slate-800 p-2 flex flex-col items-center space-y-1.5">
                {/* Keyboard Grid */}
                <div
                  onClick={() => setSelectedComponentId('keyboard')}
                  className={`w-full py-2 px-1 rounded border cursor-pointer transition-all duration-300 flex flex-wrap gap-0.5 justify-center ${
                    selectedComponentId === 'keyboard'
                      ? 'border-sky-400 bg-sky-950/90 glow-cyan scale-105 z-20'
                      : 'border-slate-800 bg-slate-900 hover:border-sky-500/50'
                  }`}
                >
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-2 rounded-xs bg-slate-800 border border-slate-700 block text-[6px] text-center"
                    />
                  ))}
                  <span className="text-[9px] text-sky-300 font-bold block w-full text-center mt-0.5">
                    KEYBOARD MATRIX
                  </span>
                </div>

                {/* Bottom Row: Ports & Trackpad */}
                <div className="w-full flex items-center justify-between px-1">
                  <div
                    onClick={() => setSelectedComponentId('ports')}
                    className={`px-1.5 py-1 rounded border text-[8px] cursor-pointer ${
                      selectedComponentId === 'ports'
                        ? 'border-sky-400 bg-sky-950 text-sky-300 font-bold glow-cyan'
                        : 'border-slate-800 text-gray-500 hover:text-sky-300'
                    }`}
                  >
                    I/O PORTS
                  </div>

                  <div
                    onClick={() => setSelectedComponentId('trackpad')}
                    className={`w-14 h-5 rounded border flex items-center justify-center text-[8px] cursor-pointer ${
                      selectedComponentId === 'trackpad'
                        ? 'border-sky-400 bg-sky-950 text-sky-300 font-bold glow-cyan scale-110'
                        : 'border-slate-800 text-gray-400 hover:text-sky-300'
                    }`}
                  >
                    TRACKPAD
                  </div>

                  <div
                    onClick={() => setSelectedComponentId('chassis')}
                    className={`px-1.5 py-1 rounded border text-[8px] cursor-pointer ${
                      selectedComponentId === 'chassis'
                        ? 'border-sky-400 bg-sky-950 text-sky-300 font-bold glow-cyan'
                        : 'border-slate-800 text-gray-500 hover:text-sky-300'
                    }`}
                  >
                    CHASSIS
                  </div>
                </div>
              </div>
            </div>

            {/* Target Reticle Overlay on Selected Area */}
            {selectedComponent && (
              <motion.div
                className="absolute border-2 border-sky-400 rounded pointer-events-none z-20 shadow-[0_0_15px_#38bdf8]"
                initial={{ opacity: 0, scale: 1.2 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  top: `${selectedComponent.bbox[0]}%`,
                  left: `${selectedComponent.bbox[1]}%`,
                  width: `${selectedComponent.bbox[3] - selectedComponent.bbox[1]}%`,
                  height: `${selectedComponent.bbox[2] - selectedComponent.bbox[0]}%`,
                }}
              >
                <div className="absolute -top-5 left-0 bg-sky-500 text-black text-[9px] font-extrabold px-1 rounded">
                  TARGET: {selectedComponent.name}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right 3 Cols: Deep Subsystem Inspector & Micro-breakdown */}
        <div className="lg:col-span-3 space-y-4">
          {selectedComponent ? (
            <div className="bg-[#050d1e] border border-sky-500/40 rounded-lg p-4 relative backdrop-blur-md">
              <div className="hud-corner-tl" />
              <div className="hud-corner-tr" />
              <div className="hud-corner-bl" />
              <div className="hud-corner-br" />

              <div className="text-[10px] text-sky-400 font-bold tracking-widest uppercase mb-1">
                [ SUBSYSTEM TELEMETRY ]
              </div>
              <h3 className="text-base font-extrabold text-white mb-1">
                {selectedComponent.name}
              </h3>
              <div className="text-[11px] text-sky-300 font-semibold mb-2">
                {selectedComponent.type}
              </div>

              <p className="text-xs text-gray-300 leading-relaxed mb-3">
                {selectedComponent.description}
              </p>

              {/* Engineering Specs */}
              <div className="bg-black/50 border border-sky-950 p-2.5 rounded text-xs space-y-1.5 mb-3">
                <div className="text-[10px] text-gray-400 font-bold tracking-wider mb-1">
                  TACTICAL SPECIFICATIONS:
                </div>
                {selectedComponent.specs.map((spec, i) => (
                  <div key={i} className="text-gray-300 flex items-start space-x-1.5">
                    <span className="text-sky-400 font-bold">•</span>
                    <span>{spec}</span>
                  </div>
                ))}
              </div>

              {/* Subcomponent Breakdown */}
              {selectedComponent.subcomponents && selectedComponent.subcomponents.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[10px] text-gray-400 font-bold tracking-wider">
                    INTERNAL COMPONENT TRACES:
                  </div>
                  {selectedComponent.subcomponents.map((sub, i) => (
                    <div
                      key={i}
                      className="bg-sky-950/30 border border-sky-900/30 p-2 rounded text-[11px]"
                    >
                      <div className="text-sky-300 font-bold">{sub.name}</div>
                      <div className="text-gray-400 text-[10px]">{sub.detail}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-black/40 border border-cyan-950 rounded-lg p-4 text-center text-xs text-gray-500">
              Select any subcomponent from the tree or viewport to inspect.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
