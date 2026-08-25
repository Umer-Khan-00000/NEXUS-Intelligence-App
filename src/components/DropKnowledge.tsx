import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Activity,
  Layers,
  ChevronRight,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { DocumentAnalysisResult, ConceptNode } from '../types';
import { playScanSound, playClickSound, playSuccessSound } from '../utils/audio';

interface DropKnowledgeProps {
  onAnalyzeComplete?: (data: DocumentAnalysisResult) => void;
  onNavigateToGraph?: () => void;
  onDebateConcept?: (concept: string) => void;
}

export const DropKnowledge: React.FC<DropKnowledgeProps> = ({
  onAnalyzeComplete,
  onNavigateToGraph,
  onDebateConcept,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<DocumentAnalysisResult | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('laws');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanStep, setScanStep] = useState<string>('IDLE');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Default initial sample analysis for immediate wow factor
  useEffect(() => {
    // If no analysis yet, load default Newtonian sample data so the page looks ready
    handleAnalyzeDocument(
      'Newtonian_Dynamics_and_Mechanical_Foundations.pdf',
      'Classical Mechanics Treatise'
    );
  }, []);

  const handleAnalyzeDocument = async (filename: string, textSnippet?: string) => {
    setIsAnalyzing(true);
    setSelectedNodeId('laws');
    setUploadProgress(10);
    setScanStep('INGESTING BINARY PAYLOAD...');
    playScanSound();

    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 15;
      });
    }, 120);

    try {
      setScanStep('EXTRACTING TOPOLOGICAL CONCEPTS & GAPS...');
      const response = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename,
          documentText: textSnippet,
          topic: filename.replace(/\.[^/.]+$/, ''),
        }),
      });

      const data: DocumentAnalysisResult = await response.json();
      clearInterval(progressInterval);
      setUploadProgress(100);
      setScanStep('GENERATING NEURAL VECTOR GRAPH...');

      setTimeout(() => {
        setAnalysisResult(data);
        setIsAnalyzing(false);
        playSuccessSound();
        if (onAnalyzeComplete) {
          onAnalyzeComplete(data);
        }
      }, 500);
    } catch (error) {
      console.error('Error analyzing document:', error);
      setIsAnalyzing(false);
      clearInterval(progressInterval);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleAnalyzeDocument(file.name, `File analysis: ${file.name}, size: ${file.size} bytes`);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleAnalyzeDocument(file.name, `File analysis: ${file.name}`);
    }
  };

  const selectedNode = analysisResult?.nodes.find((n) => n.id === selectedNodeId);

  // Compute connected nodes for highlighting
  const connectedNodeIds = React.useMemo(() => {
    if (!analysisResult || !selectedNodeId) return new Set<string>();
    const set = new Set<string>([selectedNodeId]);
    analysisResult.edges.forEach((edge) => {
      if (edge.source === selectedNodeId) set.add(edge.target);
      if (edge.target === selectedNodeId) set.add(edge.source);
    });
    return set;
  }, [analysisResult, selectedNodeId]);

  return (
    <div
      id="nexus-drop-knowledge"
      className="max-w-7xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-cyan-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-cyan-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>FEATURE 01 // KNOWLEDGE MATRIX INGESTION</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            DROP KNOWLEDGE HERE
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Drop any PDF, research paper, or textbook. NEXUS decomposes it live into structured topological concepts.
          </p>
        </div>

        {/* Quick Sample Loaders */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">Preset Feeds:</span>
          <button
            onClick={() => handleAnalyzeDocument('Classical_Mechanics_Newton.pdf', 'Newtonian mechanics & laws')}
            className="px-2.5 py-1 bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-500/40 text-cyan-300 text-xs rounded transition-colors cursor-pointer"
          >
            Newtonian Physics
          </button>
          <button
            onClick={() => handleAnalyzeDocument('Quantum_Electrodynamics_Feynman.pdf', 'Quantum field interactions, photons and electrons')}
            className="px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900/70 border border-purple-500/40 text-purple-300 text-xs rounded transition-colors cursor-pointer"
          >
            Quantum QED
          </button>
          <button
            onClick={() => handleAnalyzeDocument('Neural_Networks_Deep_Learning.pdf', 'Backpropagation, transformers, tensor calculus')}
            className="px-2.5 py-1 bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-xs rounded transition-colors cursor-pointer"
          >
            Deep Learning AI
          </button>
        </div>
      </div>

      {/* GIANT DROP AREA */}
      <div
        id="nexus-drop-zone"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleFileDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-8 sm:p-10 text-center transition-all duration-300 cursor-pointer overflow-hidden backdrop-blur-md ${
          isDragging
            ? 'border-cyan-400 bg-cyan-950/40 glow-cyan scale-[1.01]'
            : 'border-cyan-500/30 bg-[#050b18]/70 hover:border-cyan-400/60 hover:bg-cyan-950/20'
        }`}
      >
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.md"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {/* Holographic Laser Sweep */}
        {isAnalyzing && (
          <motion.div
            className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#00f0ff] z-20 pointer-events-none"
            initial={{ top: '0%' }}
            animate={{ top: ['0%', '100%', '0%'] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
          />
        )}

        <div className="flex flex-col items-center justify-center space-y-3 relative z-10">
          <div className="w-16 h-16 rounded-full border border-cyan-400/50 bg-cyan-950/60 flex items-center justify-center text-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.25)]">
            {isAnalyzing ? (
              <RefreshCw className="w-8 h-8 animate-spin text-cyan-300" />
            ) : (
              <UploadCloud className="w-8 h-8 text-cyan-300 group-hover:scale-110 transition-transform" />
            )}
          </div>

          <div className="text-lg sm:text-xl font-extrabold tracking-widest text-white">
            {isAnalyzing ? scanStep : 'DROP KNOWLEDGE HERE (PDF / DOC / TXT)'}
          </div>

          <p className="text-xs text-cyan-400/80 max-w-md">
            {isAnalyzing
              ? `Deconstructing document entropy & synthesizing dynamic concept hierarchy (${uploadProgress}%)`
              : 'Drag & drop your professor’s lecture slides, syllabus, or raw PDF here to construct instant live neural map.'}
          </p>

          {isAnalyzing && (
            <div className="w-64 h-1.5 bg-gray-900 rounded-full overflow-hidden border border-cyan-500/40 mt-2">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* ANALYSIS TELEMETRY PANEL */}
      {analysisResult && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* STATS MATRIX (Exact match to prompt) */}
          <div className="bg-[#050d1e] border border-cyan-500/30 rounded-lg p-4 sm:p-5 backdrop-blur-md relative">
            <div className="hud-corner-tl" />
            <div className="hud-corner-tr" />
            <div className="hud-corner-bl" />
            <div className="hud-corner-br" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-cyan-900/40 pb-3 mb-4 gap-2">
              <div className="flex items-center space-x-2.5">
                <FileText className="w-5 h-5 text-cyan-400" />
                <span className="text-xs sm:text-sm font-bold tracking-widest text-white">
                  DOCUMENT DETECTED:
                </span>
                <span className="text-xs font-semibold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/40">
                  {analysisResult.title}
                </span>
              </div>
              <div className="text-[11px] text-emerald-400 flex items-center space-x-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>TOPOLOGICAL DECOMPOSITION 100% COMPLETE</span>
              </div>
            </div>

            {/* 5 Prominent Metric Blocks */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="bg-black/50 border border-cyan-900/50 p-3 rounded">
                <div className="text-2xl sm:text-3xl font-black text-cyan-300">
                  {analysisResult.pageCount}
                </div>
                <div className="text-[10px] text-gray-400 tracking-widest uppercase mt-1">
                  PAGES
                </div>
              </div>

              <div className="bg-black/50 border border-cyan-900/50 p-3 rounded">
                <div className="text-2xl sm:text-3xl font-black text-emerald-300">
                  {analysisResult.conceptCount}
                </div>
                <div className="text-[10px] text-gray-400 tracking-widest uppercase mt-1">
                  CONCEPTS
                </div>
              </div>

              <div className="bg-black/50 border border-cyan-900/50 p-3 rounded">
                <div className="text-2xl sm:text-3xl font-black text-sky-300">
                  {analysisResult.relationshipCount}
                </div>
                <div className="text-[10px] text-gray-400 tracking-widest uppercase mt-1">
                  RELATIONSHIPS
                </div>
              </div>

              <div className="bg-black/50 border border-cyan-900/50 p-3 rounded">
                <div className="text-2xl sm:text-3xl font-black text-amber-300">
                  {analysisResult.keyTopicCount}
                </div>
                <div className="text-[10px] text-gray-400 tracking-widest uppercase mt-1">
                  KEY TOPICS
                </div>
              </div>

              <div className="bg-black/50 border border-rose-900/50 p-3 rounded col-span-2 sm:col-span-1">
                <div className="text-2xl sm:text-3xl font-black text-rose-400">
                  {analysisResult.gapCount}
                </div>
                <div className="text-[10px] text-rose-300/80 tracking-widest uppercase mt-1">
                  KNOWLEDGE GAPS
                </div>
              </div>
            </div>
          </div>

          {/* LIVE KNOWLEDGE GRAPH (Click node -> Everything related lights up!) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Interactive Graph Map */}
            <div className="lg:col-span-2 bg-[#050b18] border border-cyan-500/30 rounded-lg p-4 sm:p-5 relative min-h-[420px] flex flex-col justify-between">
              <div className="hud-corner-tl" />
              <div className="hud-corner-tr" />
              <div className="hud-corner-bl" />
              <div className="hud-corner-br" />

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="text-xs font-bold tracking-widest text-cyan-300">
                    LIVE CONCEPT TOPOLOGY MATRIX
                  </span>
                </div>
                <span className="text-[10px] text-gray-400">
                  CLICK ANY NODE TO ILLUMINATE SYNAPSES
                </span>
              </div>

              {/* Graphical Node Tree Visualizer */}
              <div className="relative w-full h-[320px] sm:h-[350px] bg-black/60 rounded border border-cyan-950 overflow-hidden flex items-center justify-center p-4">
                {/* Background Grid */}
                <div className="absolute inset-0 nexus-grid-bg opacity-30" />

                {/* SVG Connections Canvas */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  {analysisResult.edges.map((edge, idx) => {
                    const isSourceConnected = connectedNodeIds.has(edge.source);
                    const isTargetConnected = connectedNodeIds.has(edge.target);
                    const isHighlighted =
                      (edge.source === selectedNodeId && isTargetConnected) ||
                      (edge.target === selectedNodeId && isSourceConnected);

                    return (
                      <g key={`edge-${edge.source}-${edge.target}-${idx}`}>
                        <line
                          x1="50%"
                          y1="50%"
                          x2="50%"
                          y2="50%"
                          stroke={isHighlighted ? '#00f0ff' : 'rgba(0, 240, 255, 0.12)'}
                          strokeWidth={isHighlighted ? 2.5 : 1}
                          strokeDasharray={isHighlighted ? 'none' : '3,3'}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Structured Topology Tree Layout (Newton -> Laws -> Force/Mass/Acceleration/Energy) */}
                <div className="relative z-10 w-full flex flex-col sm:flex-row items-center justify-around gap-4 sm:gap-6">
                  {/* Origin Column */}
                  <div className="flex flex-col items-center space-y-4">
                    {analysisResult.nodes
                      .filter((n) => n.id === 'newton' || n.category === 'Origins')
                      .map((node) => {
                        const isSelected = selectedNodeId === node.id;
                        const isConnected = connectedNodeIds.has(node.id);

                        return (
                          <button
                            key={node.id}
                            id={`concept-node-${node.id}`}
                            onClick={() => {
                              playClickSound(800);
                              setSelectedNodeId(node.id);
                            }}
                            className={`px-4 py-3 rounded-lg border text-xs font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-500 text-black border-cyan-300 glow-cyan scale-110'
                                : isConnected
                                ? 'bg-cyan-950/80 text-cyan-200 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.3)]'
                                : 'bg-black/60 text-gray-400 border-cyan-900/40 hover:border-cyan-500/40 opacity-60'
                            }`}
                          >
                            <div className="text-[10px] text-cyan-400 font-normal">ORIGIN</div>
                            {node.label}
                          </button>
                        );
                      })}
                  </div>

                  <div className="text-cyan-500 font-bold hidden sm:block">───▶</div>

                  {/* Core Principle Column */}
                  <div className="flex flex-col items-center space-y-4">
                    {analysisResult.nodes
                      .filter((n) => n.id === 'laws' || n.category === 'Principles')
                      .map((node) => {
                        const isSelected = selectedNodeId === node.id;
                        const isConnected = connectedNodeIds.has(node.id);

                        return (
                          <button
                            key={node.id}
                            id={`concept-node-${node.id}`}
                            onClick={() => {
                              playClickSound(900);
                              setSelectedNodeId(node.id);
                            }}
                            className={`px-5 py-3.5 rounded-lg border text-sm font-extrabold tracking-wider transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-400 text-black border-white glow-cyan scale-110'
                                : isConnected
                                ? 'bg-cyan-950/90 text-cyan-100 border-cyan-300 shadow-[0_0_20px_rgba(0,240,255,0.4)]'
                                : 'bg-black/60 text-gray-400 border-cyan-900/40 hover:border-cyan-500/40 opacity-60'
                            }`}
                          >
                            <div className="text-[9px] text-cyan-400 font-normal tracking-widest">
                              AXIOM
                            </div>
                            {node.label}
                          </button>
                        );
                      })}
                  </div>

                  <div className="text-cyan-500 font-bold hidden sm:block">───┼───▶</div>

                  {/* Branch Vector Columns (Force, Mass, Acceleration, Energy) */}
                  <div className="grid grid-cols-2 sm:grid-cols-1 gap-2.5">
                    {analysisResult.nodes
                      .filter((n) => ['force', 'mass', 'acceleration', 'energy', 'gravity'].includes(n.id))
                      .map((node) => {
                        const isSelected = selectedNodeId === node.id;
                        const isConnected = connectedNodeIds.has(node.id);

                        return (
                          <button
                            key={node.id}
                            id={`concept-node-${node.id}`}
                            onClick={() => {
                              playClickSound(1000);
                              setSelectedNodeId(node.id);
                            }}
                            className={`px-3 py-2 rounded border text-xs font-semibold text-left transition-all duration-300 cursor-pointer flex items-center justify-between gap-2 ${
                              isSelected
                                ? 'bg-cyan-400 text-black border-white glow-cyan scale-105'
                                : isConnected
                                ? 'bg-cyan-950/80 text-cyan-200 border-cyan-400 shadow-[0_0_12px_rgba(0,240,255,0.3)]'
                                : 'bg-black/50 text-gray-500 border-cyan-950 hover:border-cyan-800 opacity-50'
                            }`}
                          >
                            <span>{node.label}</span>
                            <span
                              className={`text-[9px] px-1 rounded ${
                                isSelected
                                  ? 'bg-black text-cyan-300'
                                  : 'bg-cyan-950 text-cyan-400'
                              }`}
                            >
                              {node.mastery || 85}%
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Bottom Quick Bar */}
              <div className="flex flex-wrap items-center justify-between mt-3 text-xs text-gray-400">
                <span className="text-cyan-400">
                  ⚡ {connectedNodeIds.size} Active Neural Couplings Illuminated
                </span>
                {onNavigateToGraph && (
                  <button
                    onClick={onNavigateToGraph}
                    className="text-cyan-300 hover:text-white flex items-center space-x-1 cursor-pointer font-bold"
                  >
                    <span>OPEN FULL 3D GRAPH ENGINE</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Col: Node Deep Inspector & Knowledge Gaps */}
            <div className="space-y-4">
              {/* Selected Node Details */}
              {selectedNode ? (
                <div className="bg-[#050d1e] border border-cyan-500/40 rounded-lg p-4 relative backdrop-blur-md">
                  <div className="hud-corner-tl" />
                  <div className="hud-corner-tr" />
                  <div className="hud-corner-bl" />
                  <div className="hud-corner-br" />

                  <div className="text-[10px] text-cyan-400 font-bold tracking-widest uppercase mb-1">
                    [ NODE INSPECTION: {selectedNode.category} ]
                  </div>
                  <h3 className="text-lg font-extrabold text-white mb-2">{selectedNode.label}</h3>
                  <p className="text-xs text-gray-300 leading-relaxed mb-3">
                    {selectedNode.description}
                  </p>

                  <div className="bg-black/40 border border-cyan-900/50 p-2.5 rounded text-xs space-y-1.5 mb-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Cognitive Mastery:</span>
                      <span className="text-emerald-400 font-bold">{selectedNode.mastery || 85}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Importance Weight:</span>
                      <span className="text-cyan-300 font-bold">{selectedNode.importance}/10</span>
                    </div>
                  </div>

                  {onDebateConcept && (
                    <button
                      onClick={() => onDebateConcept(selectedNode.label)}
                      className="w-full py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-bold tracking-wider rounded transition-colors flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>DEBATE THIS WITH VOICE CORE</span>
                    </button>
                  )}
                </div>
              ) : null}

              {/* Detected Knowledge Gaps Panel */}
              <div className="bg-[#12070f] border border-rose-900/50 rounded-lg p-4 relative">
                <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold tracking-wider mb-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>IDENTIFIED KNOWLEDGE GAPS ({analysisResult.gapCount})</span>
                </div>
                <div className="space-y-2">
                  {analysisResult.knowledgeGaps.map((gap, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-gray-300 bg-black/40 border border-rose-950/60 p-2 rounded flex items-start space-x-2"
                    >
                      <span className="text-rose-400 font-bold">•</span>
                      <span>{gap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
