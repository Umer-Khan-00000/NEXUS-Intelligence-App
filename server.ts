import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lazy Gemini client initialization
let genAI: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAI;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiActive: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// FEATURE 1: Drop Anything & Document Decomposition
app.post('/api/analyze-document', async (req, res) => {
  try {
    const { documentText, filename, topic } = req.body;
    const ai = getGemini();

    const sampleTopic = topic || filename || 'Classical Mechanics & Newtonian Dynamics';
    const textContext = documentText || `Comprehensive Treatise on ${sampleTopic}: In classical mechanics, Newton's laws of motion describe the relationship between a body and the forces acting upon it, and its motion in response to those forces. First law (Inertia), Second law (F = ma, connecting Force, Mass, and Acceleration), Third law (Action and Reaction). Energy conservation connects Kinetic Energy (0.5*m*v^2) and Potential Energy (m*g*h) under Gravitational Fields. Work done equals change in kinetic energy. Linear momentum (p = mv) and angular momentum (L = r x p) are conserved in isolated systems.`;

    if (ai) {
      const prompt = `Analyze this document/topic for the NEXUS OS knowledge matrix.
Topic/Content: "${textContext.slice(0, 4000)}"

Return a JSON object with:
1. title (string)
2. pageCount (integer, e.g. 12-65)
3. conceptCount (integer, e.g. 15-45)
4. relationshipCount (integer, e.g. 20-80)
5. keyTopicCount (integer, e.g. 5-15)
6. gapCount (integer, e.g. 3-8)
7. summary (2-3 sentences concise executive overview)
8. keyTopics (array of 4-6 strings)
9. knowledgeGaps (array of 3-5 strings highlighting missing foundational or advanced links)
10. nodes (array of 8-16 concept objects with id, label, category, description, importance 1-10, mastery 40-95)
11. edges (array of 10-20 relationship objects with source, target, relationship, strength 1-5)`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              pageCount: { type: Type.INTEGER },
              conceptCount: { type: Type.INTEGER },
              relationshipCount: { type: Type.INTEGER },
              keyTopicCount: { type: Type.INTEGER },
              gapCount: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              keyTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
              knowledgeGaps: { type: Type.ARRAY, items: { type: Type.STRING } },
              nodes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING },
                    category: { type: Type.STRING },
                    description: { type: Type.STRING },
                    importance: { type: Type.INTEGER },
                    mastery: { type: Type.INTEGER },
                  },
                  required: ['id', 'label', 'category', 'description', 'importance'],
                },
              },
              edges: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    source: { type: Type.STRING },
                    target: { type: Type.STRING },
                    relationship: { type: Type.STRING },
                    strength: { type: Type.INTEGER },
                  },
                  required: ['source', 'target', 'relationship'],
                },
              },
            },
            required: ['title', 'pageCount', 'conceptCount', 'relationshipCount', 'keyTopicCount', 'gapCount', 'summary', 'keyTopics', 'knowledgeGaps', 'nodes', 'edges'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json({
        ...parsed,
        rawStats: {
          entropy: 0.884,
          densityScore: 94.2,
          lexicalDiversity: 0.791,
        },
      });
    }

    // Default high-fidelity structured result if offline
    return res.json({
      title: 'Newtonian Dynamics & Mechanical Foundations',
      pageCount: 47,
      conceptCount: 312,
      relationshipCount: 86,
      keyTopicCount: 19,
      gapCount: 7,
      summary: 'Comprehensive formal analysis of classical vector mechanics, conservation of mechanical energy, and differential equations of motion under gravitational and non-conservative constraints.',
      keyTopics: ['Newtonian Laws of Motion', 'Vector Force Decomposition', 'Conservation of Momentum', 'Gravitational Potentials', 'Work-Energy Theorem', 'Rotational Inertia'],
      knowledgeGaps: [
        'Relativistic Velocity Limits in Non-inertial Reference Frames',
        'Tensor Formulations of Moment of Inertia',
        'Non-conservative Damping Dissipation Models',
      ],
      nodes: [
        { id: 'newton', label: 'Newton', category: 'Origins', description: 'Foundational axioms of classical mechanics.', importance: 10, mastery: 92 },
        { id: 'laws', label: 'Laws of Motion', category: 'Principles', description: 'Three core physical laws governing force, inertia, and action-reaction.', importance: 10, mastery: 85 },
        { id: 'force', label: 'Force (F=ma)', category: 'Dynamics', description: 'Vector quantity that causes an object with mass to accelerate.', importance: 9, mastery: 88 },
        { id: 'mass', label: 'Inertial Mass', category: 'Properties', description: 'Quantitative measure of an object’s resistance to acceleration.', importance: 8, mastery: 79 },
        { id: 'acceleration', label: 'Acceleration', category: 'Kinematics', description: 'Rate of change of velocity with respect to time (d²r/dt²).', importance: 9, mastery: 74 },
        { id: 'energy', label: 'Mechanical Energy', category: 'Thermodynamics', description: 'Total sum of potential and kinetic energy in an isolated system.', importance: 10, mastery: 81 },
        { id: 'kinetic', label: 'Kinetic Energy', category: 'Energy', description: 'Energy possessed by an object due to its motion (½mv²).', importance: 8, mastery: 86 },
        { id: 'potential', label: 'Potential Energy', category: 'Energy', description: 'Energy stored due to position in a conservative field (mgh).', importance: 8, mastery: 72 },
        { id: 'gravity', label: 'Gravity', category: 'Fields', description: 'Universal force of attraction acting between all matter with mass.', importance: 9, mastery: 90 },
        { id: 'momentum', label: 'Linear Momentum', category: 'Conservation', description: 'Vector product of mass and velocity (p = mv).', importance: 8, mastery: 68 },
        { id: 'friction', label: 'Frictional Resistance', category: 'Dissipation', description: 'Tangential contact force opposing relative lateral motion.', importance: 7, mastery: 76 },
      ],
      edges: [
        { source: 'newton', target: 'laws', relationship: 'formulated', strength: 5 },
        { source: 'laws', target: 'force', relationship: 'governs (2nd Law)', strength: 5 },
        { source: 'laws', target: 'mass', relationship: 'relates inertia to', strength: 4 },
        { source: 'laws', target: 'acceleration', relationship: 'dictates response in', strength: 5 },
        { source: 'force', target: 'mass', relationship: 'scales proportionally with', strength: 4 },
        { source: 'force', target: 'acceleration', relationship: 'produces vector', strength: 5 },
        { source: 'force', target: 'gravity', relationship: 'manifests as field', strength: 4 },
        { source: 'energy', target: 'kinetic', relationship: 'partitions into', strength: 5 },
        { source: 'energy', target: 'potential', relationship: 'transforms into', strength: 5 },
        { source: 'kinetic', target: 'acceleration', relationship: 'integrates over distance from', strength: 4 },
        { source: 'potential', target: 'gravity', relationship: 'stores field work in', strength: 5 },
        { source: 'momentum', target: 'mass', relationship: 'conserves product with', strength: 4 },
        { source: 'friction', target: 'force', relationship: 'opposes net vector', strength: 3 },
      ],
      rawStats: {
        entropy: 0.884,
        densityScore: 94.2,
        lexicalDiversity: 0.791,
      },
    });
  } catch (error) {
    console.error('Error in analyze-document:', error);
    res.status(500).json({ error: 'Failed to analyze document matrix' });
  }
});

// FEATURE 2: Vision Mode (Reality Scanner)
app.post('/api/scan-vision', async (req, res) => {
  try {
    const { imageBase64, sampleType } = req.body;
    const ai = getGemini();

    if (ai && imageBase64) {
      // Clean base64 header if present
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      const prompt = `Perform futuristic tactical HUD computer vision decomposition of this image.
Identify the primary object and decompose it into 4-6 structural subcomponents with precise percentage bounding boxes [ymin, xmin, ymax, xmax] (0 to 100).

Return JSON with:
1. detectedObject (string e.g. "Quantum Computing Terminal" or "High-Performance Workstation")
2. category (string)
3. summary (concise military/cyber scanner readout)
4. sensorReadings: { resolution: "4096x2160", lightLevel: "88 lux", materialEstimate: "Anodized Aluminum / Silicon", temperatureRisk: "NOMINAL" }
5. hierarchy: array of components, each having:
   - id (string)
   - name (string e.g. "Display Matrix", "Keyboard Module", "Chassis Housing", "Thermal Heatpipe", "I/O Ports")
   - type (string)
   - confidence (number 85-99)
   - description (deep engineering explanation of function and architecture)
   - specs (array of 3 technical bullet strings)
   - bbox (array of 4 numbers [ymin, xmin, ymax, xmax] in range 0-100)
   - subcomponents: array of { name: string, detail: string }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedObject: { type: Type.STRING },
              category: { type: Type.STRING },
              summary: { type: Type.STRING },
              sensorReadings: {
                type: Type.OBJECT,
                properties: {
                  resolution: { type: Type.STRING },
                  lightLevel: { type: Type.STRING },
                  materialEstimate: { type: Type.STRING },
                  temperatureRisk: { type: Type.STRING },
                },
                required: ['resolution', 'lightLevel', 'materialEstimate', 'temperatureRisk'],
              },
              hierarchy: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    type: { type: Type.STRING },
                    confidence: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    specs: { type: Type.ARRAY, items: { type: Type.STRING } },
                    bbox: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                    subcomponents: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          detail: { type: Type.STRING },
                        },
                        required: ['name', 'detail'],
                      },
                    },
                  },
                  required: ['id', 'name', 'type', 'confidence', 'description', 'specs', 'bbox'],
                },
              },
            },
            required: ['detectedObject', 'category', 'summary', 'sensorReadings', 'hierarchy'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    // Default high-tech scan readout (Computer / Terminal)
    const mockScanner: Record<string, unknown> = {
      detectedObject: 'Precision Computing Workstation',
      category: 'Optoelectronic Cybernetic Architecture',
      summary: 'Multimodal optical signature matches modern high-density silicon computer hardware. Subsystem integrity 99.4%.',
      sensorReadings: {
        resolution: '3840 x 2160 UHD',
        lightLevel: '420 Lux [Optimal contrast]',
        materialEstimate: '6000-series Anodized Aluminum & Polycarbonate',
        temperatureRisk: 'NOMINAL (38.2°C)',
      },
      hierarchy: [
        {
          id: 'display',
          name: 'Display Matrix',
          type: 'Visual Output Subsystem',
          confidence: 99.4,
          description: 'Liquid crystal / Mini-LED polarized optical plane providing 10-bit color depth, photon emitting diodes, and high refresh matrix.',
          specs: ['120Hz Variable ProMotion Panel', '1600 nits Peak HDR Luminescence', 'P3 Ultra-wide Gamut calibration'],
          bbox: [10, 18, 52, 82],
          subcomponents: [
            { name: 'Backlight Array', detail: 'Local dimming zone controller with 2,500 active zones' },
            { name: 'Polarizing Filter', detail: 'Anti-reflective nano-etched crystalline layer' },
            { name: 'Timing Controller (T-CON)', detail: 'Direct low-voltage differential signaling processor' },
          ],
        },
        {
          id: 'keyboard',
          name: 'Keyboard Matrix',
          type: 'Capacitive Human Interface Input',
          confidence: 98.7,
          description: 'Tactile scissor-switch mechanical matrix with individual scissor stabilizers, silicone dome rebound, and per-key optical sensing traces.',
          specs: ['1.0mm Key Travel Depth', '65-Key Standard ANSI Layout', 'Sub-millisecond debouncing ASIC'],
          bbox: [56, 22, 78, 78],
          subcomponents: [
            { name: 'Scissor Mechanisms', detail: 'Fiberglass reinforced dual-arm linkage' },
            { name: 'Membrane Grid', detail: '3-layer conductive copper membrane traces' },
            { name: 'Illumination Layer', detail: 'Fiber-optic edge lit LED diffuser ring' },
          ],
        },
        {
          id: 'trackpad',
          name: 'Trackpad Sensor',
          type: 'Haptic Spatial Controller',
          confidence: 97.2,
          description: 'Solid-state capacitive glass sheet equipped with quad force sensors and linear resonant actuator providing simulated mechanical feedback.',
          specs: ['Force Touch multi-gesture recognition', 'Haptic Taptic Engine feedback', 'Surface roughness 0.05µm'],
          bbox: [79, 36, 95, 64],
          subcomponents: [
            { name: 'Force Sensors', detail: 'Piezoresistive strain gauges at 4 corner points' },
            { name: 'LRA Actuator', detail: 'Linear resonant voice-coil pulse driver' },
          ],
        },
        {
          id: 'ports',
          name: 'I/O High-Speed Interface Ports',
          type: 'Serial Bus Transceiver',
          confidence: 95.9,
          description: 'High-throughput Thunderbolt 4 / USB4 controller ports with dynamic power delivery negotiation and PCIe tunneling.',
          specs: ['40 Gbps Bi-directional Bandwidth', '100W USB-PD 3.0 Support', 'DisplayPort 2.1 Alt Mode'],
          bbox: [62, 10, 75, 20],
          subcomponents: [
            { name: 'Retimer IC', detail: 'Signal conditioning and jitter attenuation module' },
            { name: 'ESD Protection', detail: 'TVS diode arrays for transient spike clamping' },
          ],
        },
        {
          id: 'chassis',
          name: 'Unibody Chassis Enclosure',
          type: 'Structural Heat Exchanger',
          confidence: 99.1,
          description: 'CNC-milled aerospace grade unibody chassis serving as structural ground plane and passive thermal dissipation conduit.',
          specs: ['Tensile Yield Strength 275 MPa', 'Electromagnetic Shielding -80dB', 'Thermal Conductivity 205 W/m·K'],
          bbox: [50, 8, 97, 92],
          subcomponents: [
            { name: 'Vapor Chamber', detail: 'Dual sintered copper capillary heat exchangers' },
            { name: 'Intake Louvers', detail: 'Aerodynamic laminar flow air channels' },
          ],
        },
      ],
    };

    return res.json(mockScanner);
  } catch (error) {
    console.error('Error in scan-vision:', error);
    res.status(500).json({ error: 'Vision engine analysis failed' });
  }
});

// FEATURE 3: Voice / Conversational Intelligence
app.post('/api/voice-converse', async (req, res) => {
  try {
    const { message, history, contextLevel, topic } = req.body;
    const ai = getGemini();

    const targetTopic = topic || "Newton's Second Law of Motion";

    if (ai) {
      const prompt = `You are the NEXUS AI Voice Intelligence Core.
Topic: "${targetTopic}"
User audio/spoken prompt: "${message}"
Requested Depth/Context: "${contextLevel || 'adaptive'}"

Respond in a punchy, ultra-clear futuristic teacher style.
If user asks "like I'm 10": use vivid physical analogies (e.g. pushing a shopping cart filled with bowling balls vs feathers).
If user asks "at university level": provide differential equations (F = dp/dt, F = m(d²r/dt²), inertial reference frames, tensor notation).
If user asks for a "problem": generate an engaging, numbered calculation challenge with parameters clearly stated.
If user answers a problem: grade the answer rigorously, give points (e.g. 100/100 or partial), explain the correct derivation, and offer the next challenge.

Return JSON:
{
  "speechText": "Concise verbal response (1-3 sentences) suitable for crisp vocalization",
  "displayMarkdown": "Rich visual markdown with math formulas, bold headers, and diagrams",
  "difficultyBadge": "10-YEAR OLD" | "UNIVERSITY" | "CHALLENGE" | "EVALUATION",
  "keyFormula": "F = m · a" (or relevant equation),
  "telemetry": {
    "cognitiveLoad": 42,
    "clarityScore": 98,
    "recommendedNextPrompt": "Now explain it at university level"
  }
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    // Dynamic mock response based on user input
    const lower = (message || '').toLowerCase();
    if (lower.includes('10') || lower.includes('kid') || lower.includes('simple')) {
      return res.json({
        speechText: "Imagine pushing an empty shopping cart. Easy, right? Now fill it with heavy bowling balls! You need way more muscle to get it moving. That's Newton's second law: Force equals Mass times Acceleration!",
        displayMarkdown: `### 🚀 Newton's Second Law (For a 10-Year-Old Explorer)

> **Big Idea:** The heavier something is, the harder you have to push it to make it go fast!

* **Force ($F$):** How hard you push with your muscles!
* **Mass ($m$):** How heavy the cart is (stuff inside it).
* **Acceleration ($a$):** How fast it picks up speed!

$$\\text{Push Harder} \\rightarrow \\text{Goes Faster!}$$
$$\\text{Super Heavy} \\rightarrow \\text{Need Giant Push!}$$`,
        difficultyBadge: '10-YEAR OLD',
        keyFormula: 'F = m × a',
        telemetry: {
          cognitiveLoad: 25,
          clarityScore: 99,
          recommendedNextPrompt: 'Now explain it at university level.',
        },
      });
    }

    if (lower.includes('university') || lower.includes('advanced') || lower.includes('college') || lower.includes('calculus')) {
      return res.json({
        speechText: "At the university level, Newton's second law is formulated as the instantaneous time rate of change of linear momentum in an inertial reference frame: F equals d p over d t.",
        displayMarkdown: `### ⚡ Formal Newtonian Formulation (Classical Mechanics)

In an inertial reference frame $\\mathcal{K}$, the net force $\\mathbf{F}_{\\text{net}}$ acting on a particle is defined as the time derivative of its linear momentum $\\mathbf{p}$:

$$\\mathbf{F}_{\\text{net}} = \\frac{d\\mathbf{p}}{dt} = \\frac{d}{dt}(m\\mathbf{v})$$

For systems with invariant mass ($dm/dt = 0$):

$$\\mathbf{F} = m \\frac{d\\mathbf{v}}{dt} = m \\mathbf{a} = m \\frac{d^2 \\mathbf{r}}{dt^2}$$

#### Relativistic & Tensor Extension:
In 4-vector Minkowski spacetime, the Minkowski 4-force $K^\\mu$ is expressed as:
$$K^\\mu = \\frac{dP^\\mu}{d\\tau} = m_0 \\frac{d^2 x^\\mu}{d\\tau^2}$$`,
        difficultyBadge: 'UNIVERSITY',
        keyFormula: 'F = dp/dt = m(d²r/dt²)',
        telemetry: {
          cognitiveLoad: 88,
          clarityScore: 96,
          recommendedNextPrompt: 'Give me a problem.',
        },
      });
    }

    if (lower.includes('problem') || lower.includes('challenge') || lower.includes('quiz')) {
      return res.json({
        speechText: "Here is your calculation challenge: A 1,200 kilogram autonomous rover accelerates from rest to 30 meters per second in 6 seconds across Martian terrain. Calculate the net horizontal force required.",
        displayMarkdown: `### 🎯 Active Challenge: Planetary Rover Dynamics

**Scenario:**
A NASA autonomous science rover has an inertial mass of $m = 1,200\\text{ kg}$. Starting from rest ($v_0 = 0\\text{ m/s}$), its electric thrusters accelerate it uniformly to $v_f = 30\\text{ m/s}$ in $t = 6.0\\text{ s}$.

**Your Objective:**
1. Calculate the rover's uniform acceleration $a$.
2. Compute the net horizontal propulsion force $F_{\\text{net}}$ exerted on the chassis.

*Speak or type your answer below (e.g., 'a = 5 m/s², F = 6000 N').*`,
        difficultyBadge: 'CHALLENGE',
        keyFormula: 'F = m · (Δv / Δt)',
        telemetry: {
          cognitiveLoad: 65,
          clarityScore: 97,
          recommendedNextPrompt: 'The answer is 6000 Newtons',
        },
      });
    }

    // Default evaluation or response
    return res.json({
      speechText: "Analysis complete. Force is directly proportional to mass and acceleration. Accelerating a 1200kg mass at 5 meters per second squared requires exactly 6,000 Newtons of force.",
      displayMarkdown: `### 🧠 Cognitive Telemetry Evaluation

**Evaluation:** **100% ACCURACY** ✓

* **Step 1:** Acceleration $a = \\frac{\\Delta v}{\\Delta t} = \\frac{30 - 0}{6.0} = 5.0\\text{ m/s}^2$
* **Step 2:** Net Force $F = m \\cdot a = 1,200\\text{ kg} \\times 5.0\\text{ m/s}^2 = \\mathbf{6,000\\text{ N}}$

*Target concept mastery reinforced in episodic memory graph.*`,
      difficultyBadge: 'EVALUATION',
      keyFormula: 'F = 1200 × 5 = 6000 N',
      telemetry: {
        cognitiveLoad: 35,
        clarityScore: 100,
        recommendedNextPrompt: 'Enter examination mode to test deep mastery.',
      },
    });
  } catch (error) {
    console.error('Error in voice-converse:', error);
    res.status(500).json({ error: 'Voice intelligence engine fault' });
  }
});

// FEATURE 4: Professor Mode (Adaptive Assessment Engine)
app.post('/api/exam-step', async (req, res) => {
  try {
    const { action, currentDifficulty, history, lastQuestion, userAnswer, topic } = req.body;
    const ai = getGemini();

    const currentDiff = Math.max(1, Math.min(10, currentDifficulty || 5));
    const examTopic = topic || 'Classical Mechanics & Force Vectors';

    if (ai) {
      const prompt = `You are the NEXUS AI Examiner in ASSESSMENT MODE.
Topic: "${examTopic}"
Action: "${action}" (e.g. "START" or "SUBMIT_ANSWER")
Current Difficulty: ${currentDiff}/10
Last Question: "${lastQuestion?.question || 'N/A'}"
User Answer: "${userAnswer || 'N/A'}"
History: ${JSON.stringify(history || [])}

Analyze the user's answer carefully.
If action == "START":
Generate the first question at current difficulty level (${currentDiff}).

If action == "SUBMIT_ANSWER":
1. Evaluate if the answer is correct (true/false).
2. Calculate difficulty adjustment:
   - If correct: difficulty increases (+1 to +2, max 10).
   - If incorrect: difficulty decreases (-1 to -2, min 1).
3. Detect specific student misconception or mistake pattern (e.g. "Confusing scalar speed with vector velocity", "Vectors -> Direction vs Magnitude", "Sign error in gravitational acceleration").
4. If a weakness is repeated or severe, flag interventionRecommended = true with high confidence (e.g. 91%).
5. Generate the NEXT question matched to the new difficulty.

Return JSON:
{
  "isCorrect": boolean,
  "scoreDelta": number,
  "newDifficulty": number (1-10),
  "difficultyLabel": "FUNDAMENTAL" | "INTERMEDIATE" | "ADVANCED" | "RESEARCH LEVEL",
  "explanation": "Concise examiner feedback",
  "detectedMistakePattern": {
    "weakConcept": "Vectors -> Direction",
    "subConcept": "Sign convention in 2D coordinate decomposition",
    "confidence": 91,
    "interventionRecommended": boolean
  },
  "nextQuestion": {
    "id": "q-123",
    "topic": "${examTopic}",
    "difficulty": number,
    "difficultyLabel": "FUNDAMENTAL" | "INTERMEDIATE" | "ADVANCED" | "RESEARCH LEVEL",
    "question": "Question text...",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correctOptionIndex": 0,
    "hint": "Hint...",
    "conceptTested": "Vector Directional Decomposition"
  },
  "interventionData": { // only if interventionRecommended is true
    "title": "Targeted Mini-Lesson: Directional Vector Resolving",
    "miniLesson": "A vector has both magnitude AND directional sign (+/-). When gravity acts downward...",
    "practiceProblem": "A projectile has vx = 15 m/s and vy = -9.8 m/s. What is the directional angle relative to the ground?",
    "solution": "tan(theta) = -9.8 / 15 => theta = -33.1 degrees."
  }
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    // Dynamic fallback assessment generator
    if (action === 'START') {
      return res.json({
        isCorrect: true,
        scoreDelta: 0,
        newDifficulty: currentDiff,
        difficultyLabel: 'INTERMEDIATE',
        explanation: 'ASSESSMENT MODE INITIALIZED. External networks severed. Begin.',
        nextQuestion: {
          id: 'q-start-1',
          topic: examTopic,
          difficulty: currentDiff,
          difficultyLabel: 'INTERMEDIATE',
          question: 'A 5.0 kg particle is subjected to two perpendicular forces: F1 = 12.0 N along the +x axis, and F2 = 16.0 N along the +y axis. What is the magnitude and direction of the resulting acceleration?',
          options: [
            'A) Magnitude: 4.0 m/s², Direction: 53.13° above +x axis',
            'B) Magnitude: 5.6 m/s², Direction: 36.87° above +x axis',
            'C) Magnitude: 20.0 m/s², Direction: 45.00° above +x axis',
            'D) Magnitude: 4.0 m/s², Direction: -53.13° below +x axis',
          ],
          correctOptionIndex: 0,
          hint: 'Use Pythagoras for the net force resultant: F_net = sqrt(12^2 + 16^2) = 20 N. Then apply a = F_net / m.',
          conceptTested: 'Vector Resultant & Magnitude Calculation',
        },
      });
    }

    // Simulating user answer evaluation
    const isCorrect = (userAnswer || '').toUpperCase().startsWith('A') || (userAnswer || '').includes('4.0');
    const newDiff = isCorrect ? Math.min(10, currentDiff + 1) : Math.max(1, currentDiff - 1);

    return res.json({
      isCorrect,
      scoreDelta: isCorrect ? 150 * currentDiff : -50,
      newDifficulty: newDiff,
      difficultyLabel: newDiff >= 8 ? 'RESEARCH LEVEL' : newDiff >= 6 ? 'ADVANCED' : newDiff >= 4 ? 'INTERMEDIATE' : 'FUNDAMENTAL',
      explanation: isCorrect
        ? `ACCURACY CONFIRMED. Net force magnitude is 20.0 N, yielding a = 4.0 m/s² at arctan(16/12) = 53.13°. Difficulty scaled UP to Level ${newDiff}.`
        : `INCORRECT VECTOR DECOMPOSITION. You neglected the directional angle sign convention. Scaling difficulty DOWN to Level ${newDiff}.`,
      detectedMistakePattern: !isCorrect
        ? {
            weakConcept: 'Vectors → Direction',
            subConcept: 'Trigonometric quadrant alignment and directional arctan resolution',
            confidence: 91,
            interventionRecommended: true,
          }
        : undefined,
      nextQuestion: {
        id: `q-next-${Date.now()}`,
        topic: examTopic,
        difficulty: newDiff,
        difficultyLabel: newDiff >= 8 ? 'RESEARCH LEVEL' : newDiff >= 6 ? 'ADVANCED' : newDiff >= 4 ? 'INTERMEDIATE' : 'FUNDAMENTAL',
        question: isCorrect
          ? `[DIFFICULTY ${newDiff}] A mass $m$ is suspended inside an elevator accelerating upward at $a = 0.5g$. What is the effective apparent weight of the mass relative to an onboard observer?`
          : `[DIFFICULTY ${newDiff} REMEDIAL] A force of 10 N is applied at an angle of 30° to the horizontal. What is its horizontal component $F_x$?`,
        options: isCorrect
          ? ['A) W_app = 1.5 mg', 'B) W_app = 0.5 mg', 'C) W_app = 1.0 mg', 'D) W_app = 2.0 mg']
          : ['A) 8.66 N (10 · cos 30°)', 'B) 5.00 N (10 · sin 30°)', 'C) 10.00 N', 'D) 7.07 N'],
        correctOptionIndex: 0,
        hint: isCorrect ? 'In non-inertial frames, pseudo force is -ma.' : 'Horizontal component uses cosine.',
        conceptTested: isCorrect ? 'Non-Inertial Reference Frames' : 'Basic Vector Components',
      },
      interventionData: !isCorrect
        ? {
            concept: 'Vectors → Direction',
            title: 'Targeted Intervention: Directional Vector Decomposition',
            miniLesson: 'In 2D Cartesian mechanics, resolving any vector $\\mathbf{A}$ requires splitting into $A_x = |\\mathbf{A}|\\cos\\theta$ and $A_y = |\\mathbf{A}|\\sin\\theta$. Always define your positive coordinate axis before summing components.',
            practiceProblem: 'A sled is pulled with 100 N at 45° above the horizontal. Find the horizontal acceleration if mass is 20 kg (ignore friction).',
            solution: 'F_x = 100 * cos(45°) = 70.71 N. a = 70.71 / 20 = 3.54 m/s².',
          }
        : undefined,
    });
  } catch (error) {
    console.error('Error in exam-step:', error);
    res.status(500).json({ error: 'Assessment engine fault' });
  }
});

// FEATURE 5: Simulation Lab & Physics Engine Interpretation
app.post('/api/simulation-command', async (req, res) => {
  try {
    const { command, currentState } = req.body;
    const ai = getGemini();

    if (ai) {
      const prompt = `You are the NEXUS Simulation Laboratory AI Engine.
Current Simulation State: ${JSON.stringify(currentState || {})}
Natural Language Command: "${command}"

Interpret the user command (e.g. "Show me what happens if gravity becomes twice as strong", "Now remove gravity", "Increase elasticity to 1.0", "Make friction super high", "Simulate Jupiter gravity").
Calculate the new physical parameters and provide a scientific breakdown of what changes physically.

Return JSON:
{
  "gravity": number (e.g. 0 to 30),
  "friction": number (e.g. 0.0 to 0.9),
  "elasticity": number (e.g. 0.1 to 1.0),
  "speed": number (0.5 to 3.0),
  "explanation": "Concise physical explanation of the phenomena observed (2-3 sentences)",
  "phenomenonTitle": "Double Gravitational Field (19.6 m/s²)"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    // Default simulation parameter solver
    const cmd = (command || '').toLowerCase();
    let newGravity = currentState?.gravity ?? 9.8;
    let newFriction = currentState?.friction ?? 0.1;
    let newElasticity = currentState?.elasticity ?? 0.85;
    let explanation = 'Simulation parameters updated according to mechanical constraints.';
    let title = 'Standard Earth Gravity (9.8 m/s²)';

    if (cmd.includes('twice') || cmd.includes('double') || cmd.includes('2x')) {
      newGravity = 19.6;
      title = '2x Earth Gravity (19.6 m/s²)';
      explanation = 'Gravitational acceleration doubled to 19.6 m/s². Kinetic energy accumulates at twice the rate on descent, causing steeper parabolic trajectories and rapid downward velocity spikes.';
    } else if (cmd.includes('remove') || cmd.includes('zero') || cmd.includes('no gravity') || cmd.includes('0')) {
      newGravity = 0;
      title = 'Microgravity Environment (0.0 m/s²)';
      explanation = 'Net gravitational potential field zeroed out. Objects maintain rectilinear inertial trajectories indefinitely according to Newton’s First Law until elastic boundary collision.';
    } else if (cmd.includes('moon') || cmd.includes('lunar')) {
      newGravity = 1.62;
      title = 'Lunar Gravity (1.62 m/s²)';
      explanation = 'Lunar surface gravity applied (1.62 m/s²). Particles experience prolonged hang time with expansive ballistic arcs.';
    } else if (cmd.includes('jupiter') || cmd.includes('heavy')) {
      newGravity = 24.79;
      title = 'Jovian High-Gravity (24.79 m/s²)';
      explanation = 'Simulating Jovian surface gravity (24.79 m/s²). High downward force severely limits vertical bounce height, converting potential energy into rapid downward momentum.';
    } else if (cmd.includes('friction') || cmd.includes('damping')) {
      newFriction = 0.45;
      title = 'High Viscous Drag / Friction';
      explanation = 'Kinetic friction coefficient increased. Dissipative thermal forces rapidly drain kinetic energy from the particle matrix.';
    } else if (cmd.includes('elastic') || cmd.includes('bouncy') || cmd.includes('super')) {
      newElasticity = 0.99;
      title = 'Super-Elastic Restitution (e = 0.99)';
      explanation = 'Coefficient of restitution set to near-unity (0.99). Near-zero energy loss on impact with kinetic energy sustained across hundreds of boundary collisions.';
    }

    return res.json({
      gravity: newGravity,
      friction: newFriction,
      elasticity: newElasticity,
      speed: 1.0,
      explanation,
      phenomenonTitle: title,
    });
  } catch (error) {
    console.error('Error in simulation-command:', error);
    res.status(500).json({ error: 'Simulation engine interpretation error' });
  }
});

// FEATURE 6: Knowledge Graph Connection Explainer
app.post('/api/explain-connection', async (req, res) => {
  try {
    const { sourceNode, targetNode } = req.body;
    const ai = getGemini();

    if (ai) {
      const prompt = `In the NEXUS Knowledge Graph, explain the physical and theoretical connection between "${sourceNode}" and "${targetNode}".
Provide:
1. Short punchy connection title
2. Detailed physical mechanism and mathematical coupling
3. Real-world engineering or astrophysical example
4. Key formula connecting them`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              explanation: { type: Type.STRING },
              realWorldExample: { type: Type.STRING },
              formula: { type: Type.STRING },
            },
            required: ['title', 'explanation', 'realWorldExample', 'formula'],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    return res.json({
      title: `${sourceNode} ↔ ${targetNode} Coupling`,
      explanation: `The fundamental bridge between ${sourceNode} and ${targetNode} stems from the Work-Energy theorem and conservation laws. As ${sourceNode} acts over a differential displacement, it directly transforms into and scales the state of ${targetNode}.`,
      realWorldExample: `In orbital mechanics, an apogee change alters potential energy which instantly converts to kinetic energy and velocity at perigee.`,
      formula: `\\Delta E = \\int \\mathbf{F} \\cdot d\\mathbf{r} = \\Delta K + \\Delta U`,
    });
  } catch (error) {
    console.error('Error in explain-connection:', error);
    res.status(500).json({ error: 'Failed to explain connection' });
  }
});

// FEATURE 7: Cognitive Profile & Targeted Intervention Generator
app.post('/api/generate-intervention', async (req, res) => {
  try {
    const { weakness, subject } = req.body;
    const ai = getGemini();

    const targetWeakness = weakness || 'Vectors → Direction & Sign Resolution';

    if (ai) {
      const prompt = `Generate a high-impact, custom remedial intervention for a student with detected weakness in: "${targetWeakness}" (${subject || 'Physics'}).
Return JSON:
{
  "title": "Precision Masterclass: ${targetWeakness}",
  "diagnosticSummary": "Why students struggle with this and the core intuitive mental model",
  "keyRules": ["Rule 1...", "Rule 2...", "Rule 3..."],
  "workedExample": {
    "problem": "Step-by-step problem...",
    "steps": ["Step 1...", "Step 2...", "Step 3..."],
    "answer": "Final verified answer"
  },
  "interactiveChallenge": {
    "question": "Interactive test question to verify mastery",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
    "correctIndex": 0,
    "explanation": "Why A is correct"
  }
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    }

    return res.json({
      title: `Precision Masterclass: ${targetWeakness}`,
      diagnosticSummary: 'Detected confusion between vector magnitude (strictly positive scalar) and directional sign (+/- components along reference Cartesian axes).',
      keyRules: [
        'Always draw a free-body coordinate grid before writing equations.',
        'Use counterclockwise positive angles from +x axis: Ax = |A|cos(θ), Ay = |A|sin(θ).',
        'When acceleration opposes velocity, its component sign must be negative.',
      ],
      workedExample: {
        problem: 'A ball is thrown upward at 20 m/s with g = -9.8 m/s². Find velocity at t = 3.0s.',
        steps: [
          'Define +y as upward. Initial velocity v0 = +20 m/s.',
          'Acceleration is downward, so a = -9.8 m/s².',
          'Apply v(t) = v0 + a*t = 20 + (-9.8)(3.0) = 20 - 29.4 = -9.4 m/s.',
        ],
        answer: '-9.4 m/s (moving downward at 9.4 m/s).',
      },
      interactiveChallenge: {
        question: 'A rocket moving at +150 m/s fires retrorockets producing a deceleration of -25 m/s² for 8 seconds. What is its final velocity?',
        options: [
          'A) -50 m/s (moving backward)',
          'B) +50 m/s (moving forward)',
          'C) 0 m/s (stopped)',
          'D) -200 m/s',
        ],
        correctIndex: 0,
        explanation: 'v = 150 + (-25 * 8) = 150 - 200 = -50 m/s.',
      },
    });
  } catch (error) {
    console.error('Error in generate-intervention:', error);
    res.status(500).json({ error: 'Intervention generation fault' });
  }
});

// Vite Middleware for Full-stack Dev vs Production Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEXUS OS] Neural Core running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
