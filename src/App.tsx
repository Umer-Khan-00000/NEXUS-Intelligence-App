import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ActiveTab, DocumentAnalysisResult } from './types';
import { BootSequence } from './components/BootSequence';
import { TopNavHUD } from './components/TopNavHUD';
import { KnowledgeCoreCenter } from './components/KnowledgeCoreCenter';
import { DropKnowledge } from './components/DropKnowledge';
import { VisionScanner } from './components/VisionScanner';
import { VoiceInterface } from './components/VoiceInterface';
import { AssessmentEngine } from './components/AssessmentEngine';
import { SimulationLab } from './components/SimulationLab';
import { KnowledgeGraphView } from './components/KnowledgeGraphView';
import { MemoryTimeline } from './components/MemoryTimeline';
import { playClickSound, playSuccessSound } from './utils/audio';

export default function App() {
  const [hasBooted, setHasBooted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('core');
  const [currentTopic, setCurrentTopic] = useState<string>('Classical Mechanics & Vector Dynamics');
  const [knowledgeData, setKnowledgeData] = useState<DocumentAnalysisResult | null>(null);

  // Audio & keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow Esc to return to central Core
      if (e.key === 'Escape') {
        setActiveTab('core');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectEnvironment = (tab: ActiveTab) => {
    playClickSound(1000);
    setActiveTab(tab);
  };

  const handleDocumentAnalyzed = (data: DocumentAnalysisResult) => {
    setKnowledgeData(data);
    setCurrentTopic(data.title);
  };

  return (
    <div className="min-h-screen bg-[#02050e] text-gray-100 flex flex-col font-mono selection:bg-cyan-500 selection:text-black overflow-x-hidden relative">
      {/* Background HUD Grid & Scanlines */}
      <div className="fixed inset-0 nexus-grid-bg pointer-events-none opacity-40 z-0" />
      <div className="fixed inset-0 nexus-scanlines pointer-events-none z-0" />

      {/* BOOT SEQUENCE OVERLAY (Runs once on launch) */}
      <AnimatePresence>
        {!hasBooted && (
          <BootSequence
            onComplete={() => {
              setHasBooted(true);
              playSuccessSound();
            }}
            onBootComplete={() => {
              setHasBooted(true);
              playSuccessSound();
            }}
          />
        )}
      </AnimatePresence>

      {/* MAIN OPERATING SYSTEM INTERFACE */}
      {hasBooted && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 flex flex-col flex-1"
        >
          {/* Top HUD Navigation & Telemetry */}
          <TopNavHUD
            activeTab={activeTab}
            setActiveTab={handleSelectEnvironment}
            onSelectTab={handleSelectEnvironment}
            onOpenProfile={() => handleSelectEnvironment('memory')}
            onReboot={() => setHasBooted(false)}
          />

          {/* Dynamic Environment Viewport */}
          <main className="flex-1 w-full pb-10">
            <AnimatePresence mode="wait">
              {activeTab === 'core' && (
                <motion.div
                  key="core"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.3 }}
                >
                  <KnowledgeCoreCenter
                    onSelectEnvironment={handleSelectEnvironment}
                    onSelectSector={handleSelectEnvironment}
                  />
                </motion.div>
              )}

              {activeTab === 'learn' && (
                <motion.div
                  key="learn"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <DropKnowledge
                    onAnalyzeComplete={handleDocumentAnalyzed}
                    onNavigateToGraph={() => setActiveTab('create')}
                    onDebateConcept={(concept) => {
                      setCurrentTopic(concept);
                      setActiveTab('debate');
                    }}
                  />
                </motion.div>
              )}

              {(activeTab === 'analyze' || activeTab === 'vision') && (
                <motion.div
                  key="analyze"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <VisionScanner />
                </motion.div>
              )}

              {(activeTab === 'debate' || activeTab === 'voice') && (
                <motion.div
                  key="debate"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <VoiceInterface
                    initialTopic={currentTopic}
                    onNavigateToExam={() => setActiveTab('test')}
                  />
                </motion.div>
              )}

              {(activeTab === 'test' || activeTab === 'exam') && (
                <motion.div
                  key="test"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <AssessmentEngine
                    topic={currentTopic}
                    onInterventionGenerated={(concept) => {
                      setCurrentTopic(concept);
                    }}
                  />
                </motion.div>
              )}

              {activeTab === 'simulate' && (
                <motion.div
                  key="simulate"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <SimulationLab />
                </motion.div>
              )}

              {(activeTab === 'create' || activeTab === 'graph') && (
                <motion.div
                  key="create"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <KnowledgeGraphView
                    initialNodes={knowledgeData?.nodes}
                    initialEdges={knowledgeData?.edges}
                  />
                </motion.div>
              )}

              {(activeTab === 'memory' || activeTab === 'profile') && (
                <motion.div
                  key="memory"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  <MemoryTimeline />
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* Persistent Tactical Footer Readout */}
          <footer className="border-t border-cyan-950/80 bg-black/60 backdrop-blur-md px-4 py-2 text-[11px] text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center space-x-3">
              <span className="text-cyan-400 font-bold">NEXUS OPERATING SYSTEM v3.5.0-PRO</span>
              <span>•</span>
              <span>LATENCY: 12ms</span>
              <span>•</span>
              <span>NEURAL PIPELINE: ACTIVE</span>
            </div>

            <div className="flex items-center space-x-2 text-gray-400">
              <span>ACTIVE DOMAIN: <strong className="text-cyan-300">{currentTopic}</strong></span>
            </div>
          </footer>
        </motion.div>
      )}
    </div>
  );
}
