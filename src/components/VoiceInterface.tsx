import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Send,
  Radio,
  BookOpen,
  GraduationCap,
  Target,
  CheckCircle2,
  Square,
} from 'lucide-react';
import { speakText, stopSpeaking, playClickSound, playSuccessSound } from '../utils/audio';

interface VoiceInterfaceProps {
  initialTopic?: string;
  onNavigateToExam?: () => void;
}

interface Message {
  id: string;
  sender: 'user' | 'nexus';
  text: string;
  displayMarkdown?: string;
  difficultyBadge?: string;
  formula?: string;
  telemetry?: {
    cognitiveLoad: number;
    clarityScore: number;
    recommendedNextPrompt?: string;
  };
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({
  initialTopic = "Newton's Second Law of Motion",
  onNavigateToExam,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [inputVal, setInputVal] = useState('');
  const [activeTopic, setActiveTopic] = useState(initialTopic);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-init',
      sender: 'nexus',
      text: "NEXUS Voice Engine online. Say 'Explain Newton's second law like I'm 10', 'Explain at university level', or ask for an active calculation challenge.",
      displayMarkdown: `### 🎙️ NEXUS Spoken Dialectic Engine Online

* **Adaptive Depth:** Request any conceptual scale from fundamental analogies to graduate-level tensor mechanics.
* **Active Challenges:** Ask *"Give me a problem"* to test calculations.`,
      difficultyBadge: 'READY',
      formula: 'F = m · a',
    },
  ]);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = true;
      recog.lang = 'en-US';

      recog.onresult = (event: any) => {
        const current = event.resultIndex;
        const resultTranscript = event.results[current][0].transcript;
        setTranscript(resultTranscript);
        setInputVal(resultTranscript);
      };

      recog.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recog;
    }

    return () => {
      stopSpeaking();
    };
  }, []);

  const handleToggleListening = () => {
    playClickSound(isListening ? 700 : 1200);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      if (inputVal.trim()) {
        handleSendMessage(inputVal);
      }
    } else {
      stopSpeaking();
      setIsSpeaking(false);
      setTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch {
        setIsListening(true);
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isThinking) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setTranscript('');
    setIsThinking(true);
    setIsListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {}

    try {
      const response = await fetch('/api/voice-converse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          topic: activeTopic,
        }),
      });

      const data = await response.json();
      setIsThinking(false);

      const nexusMsg: Message = {
        id: `n-${Date.now()}`,
        sender: 'nexus',
        text: data.speechText,
        displayMarkdown: data.displayMarkdown,
        difficultyBadge: data.difficultyBadge,
        formula: data.keyFormula,
        telemetry: data.telemetry,
      };

      setMessages((prev) => [...prev, nexusMsg]);
      playSuccessSound();

      // Vocalize the response
      setIsSpeaking(true);
      speakText(data.speechText, () => {
        setIsSpeaking(false);
      });
    } catch (error) {
      console.error('Voice converse error:', error);
      setIsThinking(false);
    }
  };

  return (
    <div
      id="nexus-voice-interface"
      className="max-w-6xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-cyan-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-emerald-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>FEATURE 03 // DIALECTIC VOICE REASONING</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider">
            TALK TO THE SYSTEM
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Voice-first adaptive intelligence. Speak naturally to scale conceptual depth or solve generated challenges.
          </p>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center space-x-2 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 rounded text-xs text-emerald-300">
          <span
            className={`w-2 h-2 rounded-full ${
              isSpeaking
                ? 'bg-emerald-400 animate-ping'
                : isListening
                ? 'bg-red-400 animate-pulse'
                : 'bg-emerald-500'
            }`}
          />
          <span>
            {isSpeaking
              ? 'VOCALIZING RESPONSE'
              : isListening
              ? 'RECORDING AUDIO INPUT...'
              : 'SPECTRAL LISTENER READY'}
          </span>
        </div>
      </div>

      {/* GIANT CIRCULAR VOICE BUTTON SECTION */}
      <div className="flex flex-col items-center justify-center p-6 bg-[#050b18] border border-cyan-500/30 rounded-xl relative overflow-hidden backdrop-blur-md">
        <div className="hud-corner-tl" />
        <div className="hud-corner-tr" />
        <div className="hud-corner-bl" />
        <div className="hud-corner-br" />

        {/* Ambient pulse wave rings */}
        <div className="relative flex items-center justify-center my-4">
          {/* Outer Wave 1 */}
          <motion.div
            animate={{
              scale: isListening || isSpeaking ? [1, 1.4, 1] : [1, 1.05, 1],
              opacity: isListening || isSpeaking ? [0.3, 0.7, 0.3] : [0.1, 0.2, 0.1],
            }}
            transition={{ repeat: Infinity, duration: isSpeaking ? 1.2 : 2.5, ease: 'easeInOut' }}
            className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border-2 border-emerald-500/40"
          />

          {/* Outer Wave 2 */}
          <motion.div
            animate={{
              scale: isListening || isSpeaking ? [1.2, 1.6, 1.2] : [1.1, 1.15, 1.1],
              opacity: isListening || isSpeaking ? [0.2, 0.5, 0.2] : [0.05, 0.15, 0.05],
            }}
            transition={{ repeat: Infinity, duration: isSpeaking ? 1.5 : 3.0, ease: 'easeInOut' }}
            className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-cyan-400/30"
          />

          {/* GIANT CENTRAL BUTTON */}
          <button
            id="nexus-activate-voice-btn"
            onClick={handleToggleListening}
            className={`relative z-10 w-32 h-32 sm:w-40 sm:h-40 rounded-full flex flex-col items-center justify-center transition-all duration-300 cursor-pointer shadow-2xl ${
              isListening
                ? 'bg-red-600 border-4 border-red-300 text-white shadow-[0_0_50px_rgba(255,42,95,0.6)] scale-105 animate-pulse'
                : isSpeaking
                ? 'bg-emerald-600 border-4 border-emerald-300 text-white shadow-[0_0_50px_rgba(0,255,136,0.6)] scale-105'
                : 'bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 border-4 border-emerald-300/80 text-black hover:scale-105 shadow-[0_0_40px_rgba(0,255,136,0.4)]'
            }`}
          >
            {isListening ? (
              <>
                <Square className="w-10 h-10 mb-1" />
                <span className="text-xs font-black tracking-widest">STOP RECORDING</span>
              </>
            ) : isSpeaking ? (
              <>
                <Volume2 className="w-10 h-10 mb-1 animate-bounce" />
                <span className="text-xs font-black tracking-widest">SPEAKING...</span>
              </>
            ) : (
              <>
                <Mic className="w-10 h-10 mb-1 text-black font-extrabold" />
                <span className="text-xs sm:text-sm font-black tracking-widest text-black">
                  ACTIVATE VOICE
                </span>
              </>
            )}
          </button>
        </div>

        {/* Audio Equalizer Bars (animated during speaking/listening) */}
        <div className="flex items-center space-x-1.5 h-8 my-2">
          {Array.from({ length: 16 }).map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height:
                  isSpeaking || isListening
                    ? [4, Math.random() * 26 + 6, 4]
                    : [3, 6, 3],
              }}
              transition={{
                repeat: Infinity,
                duration: 0.3 + (i % 5) * 0.1,
                ease: 'easeInOut',
              }}
              className={`w-1 rounded-full ${
                isListening
                  ? 'bg-rose-400 shadow-[0_0_6px_#ff2a5f]'
                  : isSpeaking
                  ? 'bg-emerald-400 shadow-[0_0_6px_#00ff88]'
                  : 'bg-cyan-900/50'
              }`}
            />
          ))}
        </div>

        {/* Transcript / Spoken Real-time Feedback */}
        <div className="text-center mt-2 max-w-lg">
          <p className="text-xs text-gray-400">
            {isListening
              ? transcript || 'Listening to your voice... say any question or answer!'
              : 'Click button above to speak, or select preset progressive prompts below.'}
          </p>
        </div>

        {/* PRESET PROGRESSIVE PROMPT BUTTONS (Exact sequence from user prompt) */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4 max-w-2xl">
          <button
            onClick={() =>
              handleSendMessage("Explain Newton's second law like I'm 10.")
            }
            className="px-3 py-2 bg-black/60 hover:bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs rounded-lg flex items-center space-x-2 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,255,136,0.15)]"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>“Explain Newton's 2nd law like I'm 10”</span>
          </button>

          <button
            onClick={() =>
              handleSendMessage('Now explain it at university level.')
            }
            className="px-3 py-2 bg-black/60 hover:bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs rounded-lg flex items-center space-x-2 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.15)]"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>“Now explain it at university level”</span>
          </button>

          <button
            onClick={() => handleSendMessage('Give me a problem.')}
            className="px-3 py-2 bg-black/60 hover:bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs rounded-lg flex items-center space-x-2 transition-all cursor-pointer shadow-[0_0_10px_rgba(168,85,247,0.15)]"
          >
            <Target className="w-3.5 h-3.5" />
            <span>“Give me a problem”</span>
          </button>

          <button
            onClick={() =>
              handleSendMessage('The acceleration is 5 m/s^2 and the net force is 6000 N.')
            }
            className="px-3 py-2 bg-black/60 hover:bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs rounded-lg flex items-center space-x-2 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>“Answer: a = 5 m/s², F = 6000 N”</span>
          </button>
        </div>
      </div>

      {/* DIALOGUE & VISUAL RESPONSE STREAM */}
      <div className="space-y-4">
        {messages.map((msg) => {
          const isNexus = msg.sender === 'nexus';

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 sm:p-5 rounded-lg border backdrop-blur-md relative ${
                isNexus
                  ? 'bg-[#050d1e] border-cyan-500/30'
                  : 'bg-emerald-950/30 border-emerald-500/40 ml-auto max-w-xl'
              }`}
            >
              {isNexus && (
                <>
                  <div className="hud-corner-tl" />
                  <div className="hud-corner-tr" />
                  <div className="hud-corner-bl" />
                  <div className="hud-corner-br" />
                </>
              )}

              {/* Message Header */}
              <div className="flex items-center justify-between border-b border-cyan-950 pb-2 mb-3">
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isNexus ? 'bg-cyan-400' : 'bg-emerald-400'
                    }`}
                  />
                  <span className="text-xs font-bold tracking-widest text-white">
                    {isNexus ? 'NEXUS INTELLIGENCE SYNTHESIZER' : 'USER VOCAL INPUT'}
                  </span>
                </div>

                {msg.difficultyBadge && (
                  <span className="text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 px-2 py-0.5 rounded">
                    [{msg.difficultyBadge}]
                  </span>
                )}
              </div>

              {/* Speech / Spoken Line */}
              <div className="text-xs sm:text-sm text-cyan-200 leading-relaxed font-sans mb-3 italic">
                “{msg.text}”
              </div>

              {/* Rich Visual Markdown / Math Box */}
              {msg.displayMarkdown && (
                <div className="bg-black/50 border border-cyan-950 rounded p-3.5 text-xs text-gray-300 leading-relaxed space-y-2 font-mono whitespace-pre-line">
                  {msg.displayMarkdown}
                </div>
              )}

              {/* Formula & Cognitive Telemetry */}
              {msg.formula && (
                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-cyan-950/60 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-400">Core Equation:</span>
                    <span className="text-emerald-400 font-bold bg-black/60 px-2 py-0.5 rounded border border-emerald-500/30">
                      {msg.formula}
                    </span>
                  </div>

                  {msg.telemetry && (
                    <div className="flex items-center space-x-3 text-[11px] text-gray-400">
                      <span>
                        Cognitive Load: <strong className="text-cyan-300">{msg.telemetry.cognitiveLoad}%</strong>
                      </span>
                      <span>
                        Clarity: <strong className="text-emerald-300">{msg.telemetry.clarityScore}%</strong>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}

        {isThinking && (
          <div className="p-4 rounded-lg border border-cyan-500/30 bg-[#050d1e] flex items-center space-x-3 text-cyan-300 text-xs">
            <Radio className="w-4 h-4 animate-spin text-cyan-400" />
            <span>SYNTHESIZING MULTIMODAL DIALECTIC RESPONSE...</span>
          </div>
        )}
      </div>

      {/* Bottom Text Input (Fallback / Complementary) */}
      <div className="flex items-center space-x-2 bg-black/60 border border-cyan-500/30 rounded-lg p-2 backdrop-blur-md">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputVal)}
          placeholder="Speak or type a physics question, calculation, or explanation request..."
          className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
        />
        <button
          onClick={() => handleSendMessage(inputVal)}
          disabled={!inputVal.trim() || isThinking}
          className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black font-extrabold text-xs tracking-wider rounded transition-colors flex items-center space-x-1.5 cursor-pointer"
        >
          <span>SEND</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
