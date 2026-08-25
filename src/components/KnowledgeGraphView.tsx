import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as d3 from 'd3';
import {
  Share2,
  Sparkles,
  Search,
  Zap,
  Info,
  Maximize2,
  Minimize2,
  Layers,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { ConceptNode, ConceptEdge } from '../types';
import { playClickSound, playSuccessSound, speakText } from '../utils/audio';

interface KnowledgeGraphViewProps {
  initialNodes?: ConceptNode[];
  initialEdges?: ConceptEdge[];
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = () => {
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [targetNode, setTargetNode] = useState<ConceptNode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const [connectionExplanation, setConnectionExplanation] = useState<{
    title: string;
    explanation: string;
    realWorldExample: string;
    formula: string;
  } | null>(null);

  const [isExplaining, setIsExplaining] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  // Nodes exactly matching the user's prompt: ENERGY, KINETIC, POTENTIAL, MOTION, HEIGHT, GRAVITY, NEWTON, LAWS, FORCE, MASS, ACCELERATION
  const defaultNodes: ConceptNode[] = [
    { id: 'energy', label: 'ENERGY', category: 'Thermodynamics', description: 'Total capacity of a physical system to perform mechanical work.', importance: 10, mastery: 88 },
    { id: 'kinetic', label: 'KINETIC', category: 'Energy', description: 'Energy possessed by matter in motion (Ek = ½mv²).', importance: 9, mastery: 85 },
    { id: 'potential', label: 'POTENTIAL', category: 'Energy', description: 'Energy stored due to relative position in a conservative force field (Ep = mgh).', importance: 9, mastery: 82 },
    { id: 'motion', label: 'MOTION', category: 'Kinematics', description: 'Continuous change in spatial position of a body over time.', importance: 8, mastery: 90 },
    { id: 'height', label: 'HEIGHT (h)', category: 'Coordinates', description: 'Vertical elevation against a gravitational potential gradient.', importance: 7, mastery: 94 },
    { id: 'gravity', label: 'GRAVITY', category: 'Fields', description: 'Fundamental interaction causing mutual attraction between mass-energy.', importance: 10, mastery: 91 },
    { id: 'newton', label: 'NEWTON', category: 'Origins', description: 'Foundational axioms and laws of classical dynamics.', importance: 9, mastery: 95 },
    { id: 'laws', label: 'LAWS', category: 'Principles', description: 'Three core physical laws governing force, inertia, and reactions.', importance: 10, mastery: 88 },
    { id: 'force', label: 'FORCE (F=ma)', category: 'Dynamics', description: 'Vector interaction that alters or accelerates mass.', importance: 9, mastery: 86 },
    { id: 'mass', label: 'MASS', category: 'Properties', description: 'Quantitative scalar measure of inertia and gravitational coupling.', importance: 8, mastery: 80 },
    { id: 'acceleration', label: 'ACCELERATION', category: 'Kinematics', description: 'Time rate of change of directional velocity (a = dv/dt).', importance: 9, mastery: 74 },
  ];

  const defaultEdges: ConceptEdge[] = [
    // Top Energy Loop from Prompt
    { source: 'energy', target: 'kinetic', relationship: 'partitions into' },
    { source: 'energy', target: 'potential', relationship: 'partitions into' },
    { source: 'kinetic', target: 'motion', relationship: 'scales with velocity' },
    { source: 'potential', target: 'height', relationship: 'proportional to altitude' },
    { source: 'motion', target: 'gravity', relationship: 'accelerates under' },
    { source: 'height', target: 'gravity', relationship: 'defines potential in' },
    // Core Newtonian Branch
    { source: 'newton', target: 'laws', relationship: 'formulated' },
    { source: 'laws', target: 'force', relationship: 'governs (2nd Law)' },
    { source: 'laws', target: 'mass', relationship: 'relates inertia to' },
    { source: 'laws', target: 'acceleration', relationship: 'dictates response in' },
    { source: 'force', target: 'motion', relationship: 'induces change in' },
    { source: 'gravity', target: 'force', relationship: 'manifests as field' },
  ];

  // Initialize D3 Force Simulation
  useEffect(() => {
    const svg = d3.select(svgRef.current);
    if (!svgRef.current) return;

    svg.selectAll('*').remove();

    const width = svgRef.current.parentElement?.clientWidth || 750;
    const height = 500;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const g = svg.append('g');

    // Zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Deep clone data for D3 mutation
    const nodesData = defaultNodes.map((d) => ({ ...d }));
    const linksData = defaultEdges.map((d) => ({ ...d }));

    const simulation = d3
      .forceSimulation<any>(nodesData)
      .force(
        'link',
        d3
          .forceLink<any, any>(linksData)
          .id((d) => d.id)
          .distance(110)
      )
      .force('charge', d3.forceManyBody().strength(-350))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(45));

    // Draw Links
    const link = g
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(linksData)
      .enter()
      .append('line')
      .attr('stroke', 'rgba(0, 240, 255, 0.25)')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,4');

    // Draw Nodes Container
    const node = g
      .append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodesData)
      .enter()
      .append('g')
      .style('cursor', 'pointer')
      .call(
        d3
          .drag<any, any>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    // Node outer glow circle
    node
      .append('circle')
      .attr('r', 26)
      .attr('fill', '#050f24')
      .attr('stroke', (d) =>
        d.id === 'energy'
          ? '#eab308'
          : d.id === 'gravity'
          ? '#a855f7'
          : d.id === 'newton'
          ? '#00ff88'
          : '#00f0ff'
      )
      .attr('stroke-width', 2.5)
      .style('filter', 'drop-shadow(0px 0px 8px rgba(0, 240, 255, 0.5))');

    // Node Label
    node
      .append('text')
      .text((d) => d.label)
      .attr('text-anchor', 'middle')
      .attr('dy', 4)
      .attr('fill', '#ffffff')
      .attr('font-size', '9px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .style('pointer-events', 'none');

    // Node Click Handlers
    node.on('click', (event, d) => {
      event.stopPropagation();
      playClickSound(950);

      setSelectedNode((prev) => {
        if (!prev) return d;
        if (prev.id === d.id) return prev;
        setTargetNode(d);
        return prev;
      });

      // Highlight links in SVG
      link
        .attr('stroke', (l: any) =>
          l.source.id === d.id || l.target.id === d.id
            ? '#00ff88'
            : 'rgba(0, 240, 255, 0.15)'
        )
        .attr('stroke-width', (l: any) =>
          l.source.id === d.id || l.target.id === d.id ? 3.5 : 1.5
        )
        .attr('stroke-dasharray', (l: any) =>
          l.source.id === d.id || l.target.id === d.id ? 'none' : '4,4'
        );
    });

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    // Default select energy & gravity
    setSelectedNode(defaultNodes[0]);
    setTargetNode(defaultNodes[5]);

    return () => {
      simulation.stop();
    };
  }, []);

  // Request AI explanation of the connection
  const handleExplainConnection = async () => {
    if (!selectedNode || !targetNode || isExplaining) return;

    setIsExplaining(true);
    playClickSound(1100);

    try {
      const response = await fetch('/api/explain-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceNode: selectedNode.label,
          targetNode: targetNode.label,
        }),
      });

      const data = await response.json();
      setConnectionExplanation(data);
      setIsExplaining(false);
      playSuccessSound();
      speakText(`${selectedNode.label} and ${targetNode.label} are fundamentally linked. ${data.explanation.slice(0, 140)}`);
    } catch (error) {
      console.error('Explain connection error:', error);
      setIsExplaining(false);
    }
  };

  return (
    <div
      id="nexus-knowledge-graph"
      className="max-w-7xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-amber-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Share2 className="w-4 h-4 text-amber-400" />
            <span>FEATURE 06 // TOPOLOGICAL KNOWLEDGE GRAPH</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            SYNAPTIC KNOWLEDGE MATRIX
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Every concept forms a high-dimensional node. Click two concepts and ask “Why are these connected?” for real-time deep coupling analysis.
          </p>
        </div>

        {/* Quick Question Action Button (Exact Prompt Match) */}
        {selectedNode && targetNode && (
          <button
            id="nexus-why-connected-btn"
            onClick={handleExplainConnection}
            disabled={isExplaining}
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-black font-extrabold text-xs tracking-wider rounded-lg shadow-[0_0_20px_rgba(234,179,8,0.4)] flex items-center space-x-2 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4 text-black" />
            <span>“WHY ARE THESE CONNECTED?”</span>
          </button>
        )}
      </div>

      {/* GRAPH & EXPLAINER GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Interactive D3 Force-Directed Canvas */}
        <div className="lg:col-span-8 bg-[#040915] border border-amber-500/30 rounded-xl p-3 relative overflow-hidden backdrop-blur-md">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Top Canvas Bar */}
          <div className="flex items-center justify-between px-3 py-1.5 text-xs text-amber-300 border-b border-amber-950/60 mb-2">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-bold">TOPOLOGICAL FORCE SIMULATOR</span>
            </div>
            <span className="text-[10px] text-gray-400">
              DRAG NODES • SCROLL TO ZOOM • CLICK TO COUPLE
            </span>
          </div>

          {/* D3 SVG Viewport */}
          <div className="relative w-full h-[460px] rounded-lg border border-amber-950/60 bg-black overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 nexus-grid-bg opacity-30 pointer-events-none" />
            <svg ref={svgRef} className="w-full h-full block" />
          </div>

          {/* Bottom Active Couple Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 px-2 text-xs">
            <div className="flex items-center space-x-2">
              <span className="text-gray-400">Selected Couple:</span>
              <span className="px-2 py-0.5 bg-amber-950 border border-amber-500/50 text-amber-300 font-bold rounded">
                {selectedNode?.label || 'Node A'}
              </span>
              <span className="text-amber-500 font-bold">⟷</span>
              <span className="px-2 py-0.5 bg-amber-950 border border-amber-500/50 text-amber-300 font-bold rounded">
                {targetNode?.label || 'Node B'}
              </span>
            </div>

            <button
              onClick={handleExplainConnection}
              className="text-amber-300 hover:text-white flex items-center space-x-1 cursor-pointer font-bold"
            >
              <span>EXPLAIN COUPLING</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right 4 Cols: Live Connection & Concept Deep Explanation Panel */}
        <div className="lg:col-span-4 space-y-4">
          {connectionExplanation ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0e0a03] border-2 border-amber-500/60 rounded-xl p-5 relative backdrop-blur-md shadow-[0_0_25px_rgba(234,179,8,0.2)] space-y-4"
            >
              <div className="hud-corner-tl" />
              <div className="hud-corner-tr" />
              <div className="hud-corner-bl" />
              <div className="hud-corner-br" />

              <div className="text-[10px] text-amber-400 font-extrabold tracking-widest uppercase flex items-center space-x-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>SYNAPTIC COUPLING EXPLAINED</span>
              </div>

              <h3 className="text-base font-extrabold text-white">
                {connectionExplanation.title}
              </h3>

              <p className="text-xs text-gray-300 leading-relaxed">
                {connectionExplanation.explanation}
              </p>

              {/* Formula */}
              <div className="bg-black/60 border border-amber-900/60 p-3 rounded text-xs space-y-1">
                <div className="text-gray-400 text-[10px]">MATHEMATICAL LINK:</div>
                <div className="text-amber-300 font-bold font-mono">
                  {connectionExplanation.formula}
                </div>
              </div>

              {/* Real World Example */}
              <div className="bg-amber-950/20 border border-amber-900/40 p-3 rounded text-xs space-y-1">
                <div className="text-amber-400 font-bold text-[10px]">
                  REAL-WORLD ASTROPHYSICS / ENGINEERING:
                </div>
                <div className="text-gray-300 text-[11px] leading-relaxed">
                  {connectionExplanation.realWorldExample}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-[#080d1a] border border-cyan-500/30 rounded-xl p-5 text-xs text-gray-300 space-y-3">
              <div className="flex items-center space-x-2 text-cyan-300 font-bold">
                <Info className="w-4 h-4 text-cyan-400" />
                <span>HOW SYNAPSE COUPLING WORKS</span>
              </div>
              <p className="leading-relaxed text-gray-400">
                In classical and quantum mechanics, disparate concepts (such as Energy, Kinetic motion, Height, and Gravitational acceleration) form interconnected physical tensors.
              </p>
              <p className="leading-relaxed text-gray-400">
                Click any two nodes on the force graph to couple them, then click <strong className="text-amber-300">“Why are these connected?”</strong> to run the neural connection synthesizer.
              </p>
            </div>
          )}

          {/* Selected Node Details */}
          {selectedNode && (
            <div className="bg-black/50 border border-cyan-950 rounded-lg p-4 text-xs space-y-2">
              <div className="text-[10px] text-gray-500 font-bold">PRIMARY FOCUS NODE:</div>
              <div className="text-sm font-bold text-cyan-300">{selectedNode.label}</div>
              <p className="text-gray-400 text-[11px]">{selectedNode.description}</p>
              <div className="flex justify-between pt-2 border-t border-cyan-950 text-[11px]">
                <span className="text-gray-500">Category:</span>
                <span className="text-gray-300">{selectedNode.category}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
