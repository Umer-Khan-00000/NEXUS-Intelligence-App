import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ExamQuestion, ExamSession } from '../types';
import { playAlertSound, playSuccessSound, playClickSound } from '../utils/audio';

interface AssessmentEngineProps {
  topic?: string;
  onInterventionGenerated?: (concept: string) => void;
}

export const AssessmentEngine: React.FC<AssessmentEngineProps> = ({
  topic = 'Classical Mechanics & Vector Dynamics',
  onInterventionGenerated,
}) => {
  const [inExam, setInExam] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<ExamQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    explanation: string;
    scoreDelta: number;
    diffDelta: 'up' | 'down' | 'same';
  } | null>(null);

  const [session, setSession] = useState<ExamSession>({
    active: false,
    score: 0,
    streak: 0,
    difficulty: 5,
    history: [],
    detectedWeaknesses: [
      { concept: 'Vectors → Direction & Sign Convention', confidence: 91, occurrences: 2 },
    ],
  });

  const [detectedPattern, setDetectedPattern] = useState<{
    weakConcept: string;
    subConcept: string;
    confidence: number;
  } | null>(null);

  const [activeIntervention, setActiveIntervention] = useState<{
    title: string;
    miniLesson: string;
    practiceProblem: string;
    solution: string;
  } | null>(null);

  const handleStartExam = async () => {
    playAlertSound();
    setInExam(true);
    setFeedback(null);
    setDetectedPattern(null);
    setActiveIntervention(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/exam-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'START',
          currentDifficulty: session.difficulty,
          topic,
        }),
      });

      const data = await response.json();
      setCurrentQuestion(data.nextQuestion);
      setSession((prev) => ({
        ...prev,
        active: true,
        score: 0,
        streak: 0,
        history: [],
      }));
      setIsSubmitting(false);
    } catch (error) {
      console.error('Error starting exam:', error);
      setIsSubmitting(false);
    }
  };

  const handleSubmitAnswer = async (optionIndex?: number, manualText?: string) => {
    if (!currentQuestion || isSubmitting) return;

    setIsSubmitting(true);
    const chosenAnswer =
      manualText ||
      (optionIndex !== undefined && currentQuestion.options
        ? currentQuestion.options[optionIndex]
        : '');

    try {
      const response = await fetch('/api/exam-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SUBMIT_ANSWER',
          currentDifficulty: session.difficulty,
          lastQuestion: currentQuestion,
          userAnswer: chosenAnswer,
          topic,
          history: session.history,
        }),
      });

      const data = await response.json();

      const isCorrect = data.isCorrect;
      const diffDelta =
        data.newDifficulty > session.difficulty
          ? 'up'
          : data.newDifficulty < session.difficulty
          ? 'down'
          : 'same';

      if (isCorrect) {
        playSuccessSound();
      } else {
        playAlertSound();
      }

      setFeedback({
        isCorrect,
        explanation: data.explanation,
        scoreDelta: data.scoreDelta,
        diffDelta,
      });

      setSession((prev) => {
        const nextScore = Math.max(0, prev.score + data.scoreDelta);
        const nextStreak = isCorrect ? prev.streak + 1 : 0;
        return {
          ...prev,
          score: nextScore,
          streak: nextStreak,
          difficulty: data.newDifficulty,
          history: [
            ...prev.history,
            {
              question: currentQuestion.question,
              userAnswer: chosenAnswer,
              isCorrect,
              difficulty: session.difficulty,
            },
          ],
        };
      });

      // Handle detected mistake pattern & intervention
      if (data.detectedMistakePattern) {
        setDetectedPattern(data.detectedMistakePattern);
        if (data.interventionData) {
          setActiveIntervention(data.interventionData);
          if (onInterventionGenerated) {
            onInterventionGenerated(data.detectedMistakePattern.weakConcept);
          }
        }
      }

      // Prepare for next question after brief feedback
      setTimeout(() => {
        if (data.nextQuestion) {
          setCurrentQuestion(data.nextQuestion);
          setSelectedOption(null);
          setTypedAnswer('');
        }
        setIsSubmitting(false);
      }, 1400);
    } catch (error) {
      console.error('Error in submit exam answer:', error);
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (diff: number) => {
    if (diff >= 8) return 'text-purple-400 border-purple-500 bg-purple-950/60';
    if (diff >= 6) return 'text-rose-400 border-rose-500 bg-rose-950/60';
    if (diff >= 4) return 'text-amber-400 border-amber-500 bg-amber-950/60';
    return 'text-emerald-400 border-emerald-500 bg-emerald-950/60';
  };

  return (
    <div
      id="nexus-assessment-engine"
      className="max-w-6xl mx-auto p-4 sm:p-6 font-mono text-gray-200 select-none space-y-6"
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-rose-900/40 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-rose-500 text-xs font-bold tracking-widest uppercase mb-1">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>FEATURE 04 // RIGOROUS PROFESSOR EXAMINATION</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wider flex items-center space-x-2">
            <span>ASSESSMENT MODE</span>
            <span className="text-xs bg-rose-950 text-rose-300 border border-rose-600 px-2 py-0.5 rounded font-bold">
              SECURITY LOCKDOWN
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            AI examiner with real-time dynamic difficulty scaling and cognitive mistake pattern recognition.
          </p>
        </div>

        {inExam && (
          <div className="flex items-center space-x-3">
            {/* Score */}
            <div className="bg-black/60 border border-rose-900 px-3 py-1.5 rounded text-xs">
              <span className="text-gray-400">SCORE:</span>{' '}
              <strong className="text-rose-300 text-sm font-black">{session.score}</strong>
            </div>

            {/* Streak */}
            <div className="bg-black/60 border border-amber-900 px-3 py-1.5 rounded text-xs flex items-center space-x-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-gray-400">STREAK:</span>{' '}
              <strong className="text-amber-300 font-bold">{session.streak}</strong>
            </div>

            {/* Quit/Reset */}
            <button
              onClick={() => {
                setInExam(false);
                setCurrentQuestion(null);
              }}
              className="p-1.5 border border-rose-900/60 hover:border-rose-500 text-gray-400 hover:text-rose-300 rounded transition-colors cursor-pointer"
              title="Exit Examination"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* BEFORE EXAM START - RED WARNING HERO (Matching Prompt) */}
      {!inExam ? (
        <div className="bg-[#100307] border-2 border-rose-600/70 rounded-xl p-8 sm:p-12 text-center relative overflow-hidden backdrop-blur-md glow-red">
          <div className="hud-corner-tl" />
          <div className="hud-corner-tr" />
          <div className="hud-corner-bl" />
          <div className="hud-corner-br" />

          {/* Red Alert Banner */}
          <div className="max-w-xl mx-auto space-y-6">
            <div className="w-20 h-20 rounded-full bg-rose-950/80 border-2 border-rose-500 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(255,42,95,0.5)]">
              <ShieldAlert className="w-10 h-10 text-rose-400 animate-pulse" />
            </div>

            <div className="space-y-2">
              <div className="text-2xl sm:text-4xl font-black tracking-[0.25em] text-rose-400 glow-text-red">
                ASSESSMENT MODE
              </div>
              <div className="text-sm sm:text-base tracking-widest text-gray-300 font-bold">
                AI assistance disabled.
                <br />
                External resources disabled.
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed max-w-md mx-auto">
              The AI transforms into a strict academic examiner. Dynamic difficulty scales with every single answer. Recurring misconceptions trigger automated remedial intervention.
            </p>

            <button
              id="nexus-enter-examination-btn"
              onClick={handleStartExam}
              className="px-8 py-4 bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-black text-sm tracking-[0.3em] rounded-lg shadow-[0_0_30px_rgba(255,42,95,0.6)] hover:scale-105 transition-all cursor-pointer uppercase"
            >
              ENTER EXAMINATION • BEGIN
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE EXAMINATION HUD */
        <div className="space-y-6">
          {/* Real-time Dynamic Difficulty Bar */}
          <div className="bg-[#0b0306] border border-rose-500/40 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <span className="text-xs text-gray-400">CURRENT DIFFICULTY MATRIX:</span>
              <div
                className={`px-3 py-1 rounded border text-xs font-black tracking-widest flex items-center space-x-1.5 ${getDifficultyColor(
                  session.difficulty
                )}`}
              >
                <span>LEVEL {session.difficulty}/10</span>
                <span>•</span>
                <span>{currentQuestion?.difficultyLabel || 'INTERMEDIATE'}</span>
              </div>
            </div>

            {/* Visual Difficulty Gauge */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: 10 }).map((_, i) => {
                const isLit = i < session.difficulty;
                return (
                  <div
                    key={i}
                    className={`w-4 sm:w-6 h-2 rounded-xs transition-all ${
                      isLit
                        ? i >= 7
                          ? 'bg-purple-500 shadow-[0_0_8px_#a855f7]'
                          : i >= 5
                          ? 'bg-rose-500 shadow-[0_0_8px_#ff2a5f]'
                          : i >= 3
                          ? 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'
                          : 'bg-emerald-500 shadow-[0_0_8px_#10b981]'
                        : 'bg-gray-800'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Difficulty Delta Notification Banner (DIFFICULTY ↑ / DIFFICULTY ↓) */}
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-4 rounded-lg border flex items-center justify-between font-bold text-xs sm:text-sm tracking-wider ${
                  feedback.diffDelta === 'up'
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 glow-emerald'
                    : feedback.diffDelta === 'down'
                    ? 'bg-rose-950/80 border-rose-500 text-rose-300 glow-red'
                    : 'bg-cyan-950/80 border-cyan-500 text-cyan-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  {feedback.diffDelta === 'up' ? (
                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                  ) : feedback.diffDelta === 'down' ? (
                    <TrendingDown className="w-5 h-5 text-rose-400" />
                  ) : (
                    <HelpCircle className="w-5 h-5 text-cyan-400" />
                  )}
                  <span>
                    {feedback.diffDelta === 'up'
                      ? 'DIFFICULTY ↑ (QUESTION MASTERED • SCALING COGNITIVE DEMAND)'
                      : feedback.diffDelta === 'down'
                      ? 'DIFFICULTY ↓ (CONCEPTUAL STRUGGLE DETECTED • CALIBRATING)'
                      : 'DIFFICULTY STABLE'}
                  </span>
                </div>
                <div>{feedback.scoreDelta > 0 ? `+${feedback.scoreDelta} PTS` : `${feedback.scoreDelta} PTS`}</div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* QUESTION CARD */}
          {currentQuestion && (
            <div className="bg-[#080205] border border-rose-500/40 rounded-xl p-6 sm:p-8 relative backdrop-blur-md space-y-6">
              <div className="hud-corner-tl" />
              <div className="hud-corner-tr" />
              <div className="hud-corner-bl" />
              <div className="hud-corner-br" />

              <div className="flex items-center justify-between border-b border-rose-950 pb-3">
                <span className="text-xs text-rose-400 font-bold tracking-widest uppercase">
                  [ EXAM QUESTION • {currentQuestion.conceptTested} ]
                </span>
                <span className="text-[10px] text-gray-400">
                  TOPIC: {currentQuestion.topic}
                </span>
              </div>

              {/* Question Text */}
              <div className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                {currentQuestion.question}
              </div>

              {/* Multiple Choice Options */}
              {currentQuestion.options && currentQuestion.options.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;

                    return (
                      <button
                        key={idx}
                        id={`exam-option-${idx}`}
                        disabled={isSubmitting}
                        onClick={() => {
                          playClickSound(900);
                          setSelectedOption(idx);
                          handleSubmitAnswer(idx);
                        }}
                        className={`p-3.5 rounded-lg border text-xs sm:text-sm font-mono text-left transition-all cursor-pointer flex items-start space-x-2.5 ${
                          isSelected
                            ? 'bg-rose-600 text-white border-rose-300 font-bold shadow-[0_0_15px_rgba(255,42,95,0.6)]'
                            : 'bg-black/60 text-gray-300 border-rose-950/80 hover:border-rose-500/60 hover:bg-rose-950/30'
                        }`}
                      >
                        <span className="font-bold text-rose-400">{String.fromCharCode(65 + idx)})</span>
                        <span>{opt.replace(/^[A-D]\)\s*/, '')}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Optional Text input for written answers */}
              <div className="flex items-center space-x-2 pt-4 border-t border-rose-950/60">
                <input
                  type="text"
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmitAnswer(undefined, typedAnswer)}
                  placeholder="Or type calculation answer (e.g. 'F = 6000 N, a = 4 m/s²')..."
                  className="flex-1 bg-black/70 border border-rose-950 px-3 py-2 text-xs text-white placeholder-gray-600 rounded focus:outline-none focus:border-rose-500"
                />
                <button
                  onClick={() => handleSubmitAnswer(undefined, typedAnswer)}
                  disabled={!typedAnswer.trim() || isSubmitting}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs tracking-wider rounded transition-colors cursor-pointer"
                >
                  SUBMIT
                </button>
              </div>
            </div>
          )}

          {/* MISTAKE PATTERN DETECTION & TARGETED INTERVENTION (Exact match to prompt) */}
          {detectedPattern && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-[#19040a] border-2 border-rose-500 rounded-xl p-6 relative overflow-hidden shadow-[0_0_30px_rgba(255,42,95,0.3)] space-y-4"
            >
              <div className="flex items-center justify-between border-b border-rose-900 pb-3">
                <div className="flex items-center space-x-2 text-rose-400 font-extrabold text-xs tracking-widest uppercase">
                  <AlertTriangle className="w-5 h-5 text-rose-400 animate-pulse" />
                  <span>PATTERN DETECTED</span>
                </div>
                <span className="text-xs text-rose-300 font-bold bg-rose-950 px-2 py-0.5 rounded border border-rose-600">
                  Confidence: {detectedPattern.confidence}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-gray-400">Weak Concept:</span>
                  <div className="text-base font-black text-white mt-0.5">
                    {detectedPattern.weakConcept}
                  </div>
                  <div className="text-gray-300 text-[11px] mt-1">
                    {detectedPattern.subConcept}
                  </div>
                </div>

                <div className="flex flex-col justify-center items-start sm:items-end">
                  <div className="text-[11px] text-amber-400 font-bold mb-2">
                    ⚡ Automated intervention synthesized
                  </div>
                  {activeIntervention && (
                    <button
                      onClick={() => {
                        playClickSound();
                      }}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs tracking-wider rounded flex items-center space-x-1.5 shadow-[0_0_15px_rgba(255,42,95,0.5)] cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>LAUNCH TARGETED MINI-LESSON</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Mini Lesson Dropdown Preview */}
              {activeIntervention && (
                <div className="bg-black/60 border border-rose-900/60 rounded-lg p-4 text-xs text-gray-300 space-y-3 mt-3">
                  <div className="text-rose-300 font-bold text-sm">
                    {activeIntervention.title}
                  </div>
                  <p className="leading-relaxed">{activeIntervention.miniLesson}</p>

                  <div className="bg-[#0e0205] border border-rose-950 p-3 rounded space-y-1.5">
                    <div className="text-rose-400 font-bold">PRACTICE REINFORCEMENT:</div>
                    <div className="text-white">{activeIntervention.practiceProblem}</div>
                    <div className="text-emerald-400 font-semibold pt-1 border-t border-rose-950">
                      Solution: {activeIntervention.solution}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
