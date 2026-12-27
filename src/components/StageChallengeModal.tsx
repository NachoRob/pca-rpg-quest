import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { GUARDIAN_DIALOGUES } from '../data/guardianDialogues';
import type { PcaQuestion, StageConfig } from '../types/game';
import {
  QUESTIONS_PER_RUN,
  countMasteredInStage,
  loadMasteredQuestionIds,
  markQuestionMastered,
  pickRandomizedQuestions,
} from '../utils/questionPicker';
import { sound } from '../utils/sound';
import { getGuardianSpritePath } from '../utils/sprites';

const OPTION_KEYS = ['A', 'B', 'C', 'D'] as const;
const STREAK_BONUS_XP = 25;
const TYPEWRITER_MS_PER_CHAR = 22;
const GAME_URL = 'https://pca-rpg-quest-2026.web.app';

type ModalPhase = 'intro' | 'quiz' | 'summary';

export interface StageChallengeModalProps {
  stage: StageConfig;
  onClose: () => void;
  onComplete: (
    stageId: number,
    correct: number,
    total: number,
    earnedXp: number,
    passed: boolean,
    maxStreak: number
  ) => void;
}

export function StageChallengeModal({ stage, onClose, onComplete }: StageChallengeModalProps) {
  const dialogue = GUARDIAN_DIALOGUES[stage.id] ?? GUARDIAN_DIALOGUES[1];

  const [phase, setPhase] = useState<ModalPhase>('intro');
  const [introLineIndex, setIntroLineIndex] = useState<0 | 1>(0);
  const [typedChars, setTypedChars] = useState(0);

  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => loadMasteredQuestionIds());
  const [runQuestions, setRunQuestions] = useState<PcaQuestion[]>(() =>
    pickRandomizedQuestions(stage.questions, QUESTIONS_PER_RUN, loadMasteredQuestionIds())
  );

  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [lastBonusXp, setLastBonusXp] = useState(0);
  const [copiedResult, setCopiedResult] = useState(false);

  const recordedRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);
  const prevStageIdRef = useRef(stage.id);

  // Re-draw a fresh randomized run whenever stage.id changes
  useEffect(() => {
    if (prevStageIdRef.current === stage.id) return;
    prevStageIdRef.current = stage.id;
    const latestMastered = loadMasteredQuestionIds();
    recordedRef.current = false;
    setMasteredIds(latestMastered);
    setRunQuestions(pickRandomizedQuestions(stage.questions, QUESTIONS_PER_RUN, latestMastered));
    setPhase('intro');
    setIntroLineIndex(0);
    setTypedChars(0);
    setQuestionIndex(0);
    setSelectedIndex(null);
    setCorrectCount(0);
    setEarnedXp(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setLastBonusXp(0);
    setCopiedResult(false);
  }, [stage.id, stage.questions]);

  const finished = phase === 'summary';
  const totalQuestions = runQuestions.length;
  const currentQuestion = runQuestions[questionIndex] ?? stage.questions[0];
  const masteredInStage = countMasteredInStage(stage.questions, masteredIds);
  const allPoolMastered = masteredInStage >= stage.questions.length;
  const answered = selectedIndex !== null;
  const isCorrectAnswer = answered && selectedIndex === currentQuestion.correctIndex;
  const passed = correctCount >= stage.passThreshold;

  const activeIntroLine = dialogue.introLines[introLineIndex];
  const isTypingIntro = phase === 'intro' && typedChars < activeIntroLine.length;
  const displayedIntroText = activeIntroLine.slice(0, typedChars);

  const stageRank =
    correctCount === totalQuestions
      ? 'S-RANK'
      : passed
        ? 'A-RANK'
        : correctCount >= 2
          ? 'B-RANK'
          : 'C-RANK';

  const shareTweetText = passed
    ? stage.id === 5
      ? `👑 I just defeated ${stage.guardianName} and conquered PCA Quest: Cloud Architect Realm! ${correctCount}/${totalQuestions} (${stageRank}) · +${earnedXp} XP · Claimed the ${stage.badgeName} ${stage.badgeIcon}\n\nChallenge the Spire: ${GAME_URL}\n#GoogleCloud #PCAQuest`
      : `⚔️ Cleared Stage ${stage.id}: ${stage.name} (${stage.guardianName}) in PCA Quest! ${correctCount}/${totalQuestions} (${stageRank}) · +${earnedXp} XP · Unlocked ${stage.badgeName} ${stage.badgeIcon}\n\nPlay: ${GAME_URL}\n#GoogleCloud #PCAQuest`
    : `🛡️ Battled ${stage.guardianName} in Stage ${stage.id}: ${stage.name} on PCA Quest — scored ${correctCount}/${totalQuestions} (+${earnedXp} XP). Going back for the rematch!\n\nPlay: ${GAME_URL}\n#GoogleCloud #PCAQuest`;

  const shareIntentUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(shareTweetText)}`;

  // Clear copy toast timer on unmount
  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Typewriter animation for the 16-bit JRPG pre-battle intro
  useEffect(() => {
    if (phase !== 'intro') return;
    if (typedChars >= activeIntroLine.length) return;

    const timer = window.setTimeout(() => {
      setTypedChars((c) => c + 1);
    }, TYPEWRITER_MS_PER_CHAR);

    return () => window.clearTimeout(timer);
  }, [phase, introLineIndex, typedChars, activeIntroLine.length]);

  const handleStartTrial = useCallback(() => {
    setPhase('quiz');
    sound.playDialogOpen();
  }, []);

  const handleAdvanceIntro = useCallback(() => {
    if (typedChars < activeIntroLine.length) {
      setTypedChars(activeIntroLine.length);
      sound.playTick();
      return;
    }

    if (introLineIndex === 0) {
      setIntroLineIndex(1);
      setTypedChars(0);
      sound.playTick();
      return;
    }

    handleStartTrial();
  }, [typedChars, activeIntroLine.length, introLineIndex, handleStartTrial]);

  const handleSelectOption = (idx: number) => {
    if (answered || phase !== 'quiz') return;
    setSelectedIndex(idx);

    const correct = idx === currentQuestion.correctIndex;
    if (correct) {
      const nextStreak = currentStreak + 1;
      const bonus = nextStreak >= 2 ? STREAK_BONUS_XP : 0;
      const gained = currentQuestion.xpReward + bonus;
      const updatedMastered = markQuestionMastered(currentQuestion.id);
      setMasteredIds(updatedMastered);
      setCorrectCount((c) => c + 1);
      setCurrentStreak(nextStreak);
      setMaxStreak((m) => Math.max(m, nextStreak));
      setEarnedXp((x) => x + gained);
      setLastBonusXp(bonus);
      sound.playCorrect();
    } else {
      setCurrentStreak(0);
      setLastBonusXp(0);
      sound.playWrong();
    }
  };

  const handleNext = () => {
    if (!answered) return;
    if (questionIndex + 1 < totalQuestions) {
      setQuestionIndex((i) => i + 1);
      setSelectedIndex(null);
      setLastBonusXp(0);
      sound.playTick();
      return;
    }

    setPhase('summary');
    const didPass = correctCount >= stage.passThreshold;
    if (didPass) {
      sound.playStageClear();
    } else {
      sound.playStageFail();
    }

    if (!recordedRef.current) {
      recordedRef.current = true;
      onComplete(stage.id, correctCount, totalQuestions, earnedXp, didPass, maxStreak);
    }
  };

  const handleRetry = () => {
    const latestMastered = loadMasteredQuestionIds();
    recordedRef.current = false;
    setMasteredIds(latestMastered);
    setRunQuestions(pickRandomizedQuestions(stage.questions, QUESTIONS_PER_RUN, latestMastered));
    setQuestionIndex(0);
    setSelectedIndex(null);
    setCorrectCount(0);
    setEarnedXp(0);
    setCurrentStreak(0);
    setMaxStreak(0);
    setLastBonusXp(0);
    setCopiedResult(false);
    setPhase('quiz');
    sound.playDialogOpen();
  };

  const handleCopyResult = async () => {
    try {
      await navigator.clipboard.writeText(shareTweetText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareTweetText;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopiedResult(true);
    sound.playTick();
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedResult(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  // Keyboard shortcuts: Escape close, Space/Enter advance intro or next question, 1-4 answer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (phase === 'intro') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleAdvanceIntro();
        }
        return;
      }

      if (phase === 'summary') return;

      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key) - 1);
        return;
      }

      if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const progressPct = finished
    ? 100
    : Math.round(((questionIndex + (answered ? 1 : 0)) / totalQuestions) * 100);

  const reactionQuip = isCorrectAnswer
    ? dialogue.correctQuips[questionIndex % 3]
    : dialogue.wrongQuips[questionIndex % 3];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-modal-title"
      style={{ padding: 12 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="battle-dialog battle-modal"
        style={{
          ['--stage-accent' as string]: stage.themeColor,
          padding: '14px 16px',
          gap: 10,
          maxHeight: 'calc(100vh - 24px)',
        }}
      >
        {/* Header */}
        <div
          className="battle-header"
          style={{ paddingBottom: 9, gap: 10 }}
        >
          <div className="guardian-badge" style={{ gap: 10 }}>
            <div
              className="guardian-portrait guardian-portrait-lg"
              style={{
                borderColor: stage.themeColor,
                width: phase === 'intro' ? 56 : 58,
                height: phase === 'intro' ? 56 : 58,
              }}
            >
              <img
                src={getGuardianSpritePath(stage.id)}
                alt={stage.guardianName}
                className="guardian-portrait-img"
              />
            </div>
            <div>
              <div className="stage-tag" style={{ marginBottom: 3 }}>
                STAGE {stage.id} · {stage.guardianTitle.toUpperCase()}
              </div>
              <h2
                id="stage-modal-title"
                className="battle-title"
                style={{ fontSize: 16 }}
              >
                {stage.name}
              </h2>
              <p className="guardian-sub" style={{ fontSize: 11.5 }}>
                Guardian: {stage.guardianName}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onClick={onClose}
            aria-label="Close challenge"
          >
            <X size={14} />
            <span>Exit</span>
          </button>
        </div>

        {/* Phase 1: Classic 16-bit JRPG Pre-Battle Dialogue Beat */}
        {phase === 'intro' && (
          <div
            className="battle-body"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              padding: '10px 4px 4px',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div
                className="guardian-portrait guardian-portrait-lg"
                style={{
                  width: 124,
                  height: 124,
                  borderColor: stage.themeColor,
                  borderWidth: 3,
                  boxShadow: `0 0 24px ${stage.themeColor}33, 5px 5px 0 #05070e`,
                }}
              >
                <img
                  src={getGuardianSpritePath(stage.id)}
                  alt={stage.guardianName}
                  className="guardian-portrait-img"
                />
              </div>
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 12,
                    color: stage.themeColor,
                    textShadow: '2px 2px 0 #05070e',
                  }}
                >
                  {stage.guardianName}
                </div>
                <div
                  className="pixel-mono"
                  style={{
                    fontSize: 11,
                    color: 'var(--text-secondary)',
                    marginTop: 4,
                  }}
                >
                  {stage.guardianTitle} · Pass {stage.passThreshold}/{totalQuestions} to claim{' '}
                  {stage.badgeIcon} {stage.badgeName}
                </div>
              </div>
            </div>

            <div
              role="button"
              tabIndex={0}
              className="jrpg-intro-box"
              onClick={handleAdvanceIntro}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdvanceIntro();
                }
              }}
              aria-label="Advance Guardian dialogue"
              style={{
                width: '100%',
                minHeight: 112,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
                padding: '16px 18px',
                background: '#0b1120',
                border: `3px solid ${stage.themeColor}`,
                boxShadow: 'inset 0 -3px 0 rgba(0, 0, 0, 0.45), 4px 4px 0 #05070e',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 8.5,
                    color: stage.themeColor,
                    letterSpacing: '0.05em',
                  }}
                >
                  <span>{stage.guardianName.toUpperCase()}</span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    LINE {introLineIndex + 1} / 2
                  </span>
                </div>
                <p
                  className="jrpg-typewriter-text"
                  style={{
                    margin: 0,
                    fontSize: 15.5,
                    lineHeight: 1.55,
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-body)',
                  }}
                >
                  “{displayedIntroText}
                  {isTypingIntro ? <span className="jrpg-cursor" aria-hidden="true">▌</span> : '”'}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  color: 'var(--text-muted)',
                }}
              >
                <span>
                  {isTypingIntro
                    ? '[SPACE / CLICK] Complete line'
                    : introLineIndex === 0
                      ? '[SPACE / CLICK] Continue ▾'
                      : '[SPACE / CLICK] Enter battle ▸'}
                </span>
                <span style={{ color: stage.themeColor }}>
                  {introLineIndex === 0 ? '● ○' : '● ●'}
                </span>
              </div>
            </div>

            <div
              className="battle-footer"
              style={{ width: '100%', paddingTop: 2 }}
            >
              <button
                type="button"
                className="pixel-btn pixel-btn-sm"
                onClick={handleStartTrial}
                style={{ color: 'var(--text-secondary)' }}
              >
                Skip Intro
              </button>

              <button
                type="button"
                className={`pixel-btn ${
                  introLineIndex === 1 && !isTypingIntro
                    ? 'pixel-btn-gold'
                    : 'pixel-btn-cyan'
                }`}
                onClick={handleStartTrial}
              >
                <span>BEGIN TRIAL</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Status Bar (visible during quiz & summary) */}
        {phase !== 'intro' && (
          <div
            className="battle-status-strip"
            style={{ padding: '7px 10px', gap: 10 }}
          >
            <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 8.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <span>
                  {finished
                    ? 'CHALLENGE COMPLETE'
                    : `QUESTION ${questionIndex + 1} / ${totalQuestions}`}
                </span>
                <span>GOAL: {stage.passThreshold}/{totalQuestions}</span>
              </div>
              <div className="pixel-progress-track" style={{ height: 10 }}>
                <div className="pixel-progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <span
                className="pixel-mono"
                title="Unique questions mastered in this stage pool"
                style={{
                  padding: '4px 8px',
                  border: `2px solid ${allPoolMastered ? 'var(--accent-emerald)' : 'var(--border-dim)'}`,
                  background: allPoolMastered ? '#0d261f' : 'var(--bg-deep)',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  color: allPoolMastered ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                }}
              >
                POOL: {masteredInStage}/{stage.questions.length} MASTERED
              </span>
              <span
                className="streak-chip"
                title="Current correct answer streak"
                style={{ padding: '4px 8px', fontSize: 8.5 }}
              >
                <Flame size={12} />
                <span>STREAK x{currentStreak}</span>
              </span>
              <span
                className="pixel-mono"
                style={{
                  padding: '4px 8px',
                  border: '2px solid var(--border-light)',
                  background: 'var(--panel-stone-alt)',
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: 'var(--accent-gold)',
                }}
              >
                +{earnedXp} XP
              </span>
            </div>
          </div>
        )}

        {/* Phase 2: Active Quiz */}
        {phase === 'quiz' && (
          <div
            className="battle-body"
            style={{ display: 'flex', flexDirection: 'column', gap: 9 }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {currentQuestion.caseStudy && (
                <span className="case-tag" style={{ padding: '3px 8px', fontSize: 10.5 }}>
                  <BookOpen size={12} />
                  <span>CASE STUDY: {currentQuestion.caseStudy}</span>
                </span>
              )}
              <span
                className="pixel-mono"
                style={{
                  padding: '3px 8px',
                  fontSize: 10.5,
                  fontWeight: 700,
                  border: '2px solid var(--border-dim)',
                  background: 'var(--bg-deep)',
                  color:
                    currentQuestion.difficulty === 'Boss'
                      ? '#fda4af'
                      : currentQuestion.difficulty === 'Architect'
                        ? '#fde68a'
                        : '#7dd3fc',
                }}
              >
                Level: {currentQuestion.difficulty} · {currentQuestion.xpReward} XP
              </span>
            </div>

            <div
              className="question-box"
              style={{ padding: '11px 13px', fontSize: 14.5, lineHeight: 1.45 }}
            >
              {currentQuestion.scenario}
            </div>

            <div
              className="options-grid"
              role="group"
              aria-label="Answer options"
              style={{ gap: 7 }}
            >
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = selectedIndex === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let stateClass = '';
                if (answered) {
                  if (isCorrectOpt) stateClass = 'option-correct';
                  else if (isSelected && !isCorrectOpt) stateClass = 'option-wrong';
                  else stateClass = 'option-dimmed';
                }

                return (
                  <button
                    key={`${currentQuestion.id}-${idx}`}
                    type="button"
                    disabled={answered}
                    onClick={() => handleSelectOption(idx)}
                    className={`option-btn ${stateClass}`}
                    style={{ padding: '8px 11px', gap: 10, fontSize: 13.5, lineHeight: 1.35 }}
                  >
                    <span
                      className="option-key"
                      style={{ width: 28, height: 28, fontSize: 10 }}
                    >
                      {OPTION_KEYS[idx]}
                    </span>
                    <span>{optText}</span>
                    <span>
                      {answered && isCorrectOpt && (
                        <CheckCircle2 size={17} color="#34d399" />
                      )}
                      {answered && isSelected && !isCorrectOpt && (
                        <XCircle size={17} color="#fb7185" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {answered && (
              <>
                <div
                  className="guardian-quip-bubble"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '7px 11px',
                    background: isCorrectAnswer ? '#0d261f' : '#2b121b',
                    border: `2px solid ${
                      isCorrectAnswer ? 'var(--accent-emerald)' : 'var(--accent-crimson)'
                    }`,
                    borderLeft: `4px solid ${
                      isCorrectAnswer ? 'var(--accent-emerald)' : 'var(--accent-crimson)'
                    }`,
                    fontSize: 12.5,
                    lineHeight: 1.35,
                    color: isCorrectAnswer ? '#d1fae5' : '#ffe4e6',
                  }}
                >
                  <img
                    src={getGuardianSpritePath(stage.id)}
                    alt=""
                    aria-hidden="true"
                    style={{
                      width: 28,
                      height: 28,
                      objectFit: 'contain',
                      imageRendering: 'pixelated',
                      flexShrink: 0,
                    }}
                  />
                  <span>
                    <strong
                      style={{
                        fontFamily: 'var(--font-pixel)',
                        fontSize: 8.5,
                        color: stage.themeColor,
                        marginRight: 8,
                        letterSpacing: '0.03em',
                      }}
                    >
                      {stage.guardianName}:
                    </strong>
                    “{reactionQuip}”
                  </span>
                </div>

                <div
                  className={`explanation-box ${
                    isCorrectAnswer ? '' : 'explanation-box-wrong'
                  }`}
                  style={{ padding: '10px 12px', fontSize: 13, lineHeight: 1.44 }}
                >
                  <div className="explanation-heading" style={{ marginBottom: 4 }}>
                    <span
                      style={{
                        color: isCorrectAnswer
                          ? 'var(--accent-emerald)'
                          : 'var(--accent-crimson)',
                      }}
                    >
                      {isCorrectAnswer ? 'CORRECT!' : 'INCORRECT'}
                    </span>
                    {isCorrectAnswer && (
                      <span style={{ color: 'var(--accent-gold)' }}>
                        +{currentQuestion.xpReward} XP
                        {lastBonusXp > 0 ? ` (+${lastBonusXp} streak bonus)` : ''}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 7.5,
                      color: 'var(--text-secondary)',
                      marginBottom: 4,
                      letterSpacing: '0.04em',
                    }}
                  >
                    ARCHITECTURAL RATIONALE
                  </div>
                  <div>{currentQuestion.explanation}</div>
                </div>
              </>
            )}

            <div className="battle-footer" style={{ paddingTop: 2 }}>
              <span className="muted-note">
                Shortcuts: <span className="keycap">1</span>–<span className="keycap">4</span> to answer
                {answered ? (
                  <>
                    {' '}· <span className="keycap">Enter</span> to continue
                  </>
                ) : null}
              </span>

              <button
                type="button"
                disabled={!answered}
                onClick={handleNext}
                className={`pixel-btn ${answered ? 'pixel-btn-gold' : ''}`}
                style={{ padding: '8px 13px', fontSize: 10 }}
              >
                <span>
                  {questionIndex + 1 < totalQuestions
                    ? 'Next Question'
                    : 'View Results'}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Phase 3: End-of-Stage Summary */}
        {phase === 'summary' && (
          <div className="summary-panel" style={{ gap: 12, padding: '12px 8px 6px' }}>
            <div
              className={`summary-banner ${passed ? '' : 'summary-banner-failed'}`}
              style={{ padding: '10px 18px' }}
            >
              {passed ? 'STAGE CLEARED!' : 'STAGE LOCKED'}
            </div>

            {passed && (
              <div className="badge-unlock-card" style={{ padding: '8px 12px', fontSize: 12.5 }}>
                <Trophy size={16} color="#f5c542" />
                <span>
                  Badge unlocked: {stage.badgeIcon} {stage.badgeName}
                </span>
              </div>
            )}

            <div className="summary-stats">
              <div className="summary-stat-card" style={{ padding: '11px 8px' }}>
                <div
                  className="summary-stat-val"
                  style={{ color: passed ? 'var(--accent-emerald)' : 'var(--accent-crimson)' }}
                >
                  {correctCount} / {totalQuestions}
                </div>
                <div className="summary-stat-lbl">Score ({stageRank})</div>
              </div>
              <div className="summary-stat-card" style={{ padding: '11px 8px' }}>
                <div className="summary-stat-val">+{earnedXp}</div>
                <div className="summary-stat-lbl">Round XP</div>
              </div>
              <div className="summary-stat-card" style={{ padding: '11px 8px' }}>
                <div className="summary-stat-val" style={{ color: 'var(--accent-orange)' }}>
                  x{maxStreak}
                </div>
                <div className="summary-stat-lbl">Max Streak</div>
              </div>
            </div>

            {/* Retro Guardian Quote Box */}
            <div
              className="guardian-quip-bubble"
              style={{
                width: '100%',
                maxWidth: 620,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                textAlign: 'left',
                padding: '10px 14px',
                background: '#0b1120',
                border: `2px solid ${stage.themeColor}`,
                borderLeft: `4px solid ${passed ? 'var(--accent-emerald)' : 'var(--accent-crimson)'}`,
                boxShadow: '3px 3px 0 #05070e',
              }}
            >
              <img
                src={getGuardianSpritePath(stage.id)}
                alt={stage.guardianName}
                style={{
                  width: 44,
                  height: 44,
                  objectFit: 'contain',
                  imageRendering: 'pixelated',
                  flexShrink: 0,
                }}
              />
              <div>
                <div
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 8.5,
                    color: stage.themeColor,
                    marginBottom: 4,
                  }}
                >
                  {stage.guardianName.toUpperCase()} · {passed ? 'VERDICT' : 'CHALLENGE'}
                </div>
                <div style={{ fontSize: 13.5, lineHeight: 1.45, color: 'var(--text-primary)' }}>
                  “{passed ? dialogue.victoryQuote : dialogue.defeatQuote}”
                </div>
              </div>
            </div>

            <p className="summary-message" style={{ fontSize: 13.5 }}>
              {passed ? (
                stage.id < 5 ? (
                  <>
                    You defeated <strong>{stage.guardianName}</strong>. The gate to{' '}
                    <strong>Stage {stage.id + 1}</strong> is now open on the map!
                  </>
                ) : (
                  <>
                    Eternal glory! You defeated <strong>{stage.guardianName}</strong> and conquered
                    the Cloud Architect Spire.
                  </>
                )
              ) : (
                <>
                  <ShieldAlert
                    size={15}
                    style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6, color: '#fb7185' }}
                  />
                  You need at least <strong>{stage.passThreshold}/{totalQuestions}</strong> to unlock
                  the next gate — your score has been recorded, try again!
                </>
              )}
            </p>

            {/* Share row */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
              <a
                href={shareIntentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn pixel-btn-sm pixel-btn-x"
                style={{ textDecoration: 'none' }}
              >
                <Share2 size={13} />
                <span>SHARE ON X</span>
              </a>
              <button
                type="button"
                className="pixel-btn pixel-btn-sm"
                onClick={handleCopyResult}
              >
                {copiedResult ? (
                  <>
                    <Check size={13} color="#34d399" />
                    <span style={{ color: '#34d399' }}>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>COPY RESULT</span>
                  </>
                )}
              </button>
            </div>

            {/* Navigation actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              <button type="button" className="pixel-btn pixel-btn-cyan" onClick={handleRetry}>
                <RotateCcw size={14} />
                <span>Retry Stage</span>
              </button>
              <button
                type="button"
                className={`pixel-btn ${passed ? 'pixel-btn-gold' : ''}`}
                onClick={onClose}
              >
                <Sparkles size={14} />
                <span>Back to Map</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
