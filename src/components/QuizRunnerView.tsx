import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  HelpCircle,
  Send,
  XCircle,
} from 'lucide-react';
import { ModuleMeta, SessionConfig, SessionQuestion, SessionSummary } from '../types';
import { formatDuration, OPTION_LETTERS } from '../utils/quiz';

interface QuizRunnerViewProps {
  moduleMeta: ModuleMeta;
  questions: SessionQuestion[];
  config: SessionConfig;
  isRemedial: boolean;
  onExit: () => void;
  onFinish: (summary: SessionSummary) => void;
}

export function QuizRunnerView({
  moduleMeta,
  questions,
  config,
  isRemedial,
  onExit,
  onFinish,
}: QuizRunnerViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const totalTimerSeconds = useMemo(() => {
    if (config.timerOption === 'none') return null;
    const perQuestion = config.timerOption === '1m' ? 60 : 90;
    return questions.length * perQuestion;
  }, [config.timerOption, questions.length]);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const finishedRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentQuestion.id] ?? null;
  const isPracticeRevealed = config.mode === 'practice' && currentAnswer !== null;

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== null).length,
    [questions, answers],
  );
  const unansweredCount = questions.length - answeredCount;
  const flaggedCount = useMemo(
    () => questions.filter((q) => flagged[q.id]).length,
    [questions, flagged],
  );

  const finalizeSession = useCallback(
    (finalElapsed?: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish({
        questions,
        answers,
        flagged,
        elapsedSeconds: finalElapsed ?? elapsedSeconds,
        config,
        isRemedial,
      });
    },
    [answers, config, elapsedSeconds, flagged, isRemedial, onFinish, questions],
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (totalTimerSeconds !== null && next >= totalTimerSeconds) {
          window.clearInterval(id);
          window.setTimeout(() => finalizeSession(totalTimerSeconds), 0);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [totalTimerSeconds, finalizeSession]);

  const handleSelectOption = useCallback(
    (optionIdx: number) => {
      if (config.mode === 'practice' && answers[currentQuestion.id] !== undefined && answers[currentQuestion.id] !== null) {
        return; // Lock answer once revealed in practice mode
      }
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: optionIdx,
      }));
    },
    [answers, config.mode, currentQuestion.id],
  );

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  }, [currentQuestion.id]);

  // Keyboard shortcuts: A-D / 1-4 to select, ArrowLeft/ArrowRight to navigate, F to flag
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showSubmitModal || showExitModal) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowleft') {
        e.preventDefault();
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === 'arrowright') {
        e.preventDefault();
        setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (key === 'f') {
        e.preventDefault();
        toggleFlag();
      } else if (['a', 'b', 'c', 'd'].includes(key)) {
        e.preventDefault();
        handleSelectOption(['a', 'b', 'c', 'd'].indexOf(key));
      } else if (['1', '2', '3', '4'].includes(key)) {
        e.preventDefault();
        handleSelectOption(Number(key) - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectOption, questions.length, showExitModal, showSubmitModal, toggleFlag]);

  const remainingSeconds =
    totalTimerSeconds !== null ? Math.max(0, totalTimerSeconds - elapsedSeconds) : null;
  const isTimerLow =
    remainingSeconds !== null &&
    totalTimerSeconds !== null &&
    remainingSeconds <= Math.max(60, Math.floor(totalTimerSeconds * 0.2));

  const handleRequestSubmit = () => {
    if (unansweredCount > 0 || flaggedCount > 0) {
      setShowSubmitModal(true);
    } else {
      finalizeSession();
    }
  };

  return (
    <div className="runner-page">
      <header className="runner-topbar">
        <div className="container runner-topbar-inner">
          <div className="runner-brand">
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => setShowExitModal(true)}
            >
              Keluar
            </button>
            <div className="runner-title-wrap">
              <strong>{moduleMeta.shortTitle}</strong>
              <span>
                {isRemedial ? 'Sesi Remedial • ' : ''}
                {config.mode === 'exam' ? 'Mode Ujian CBT' : 'Mode Latihan'} • Soal{' '}
                {currentIndex + 1}/{questions.length}
              </span>
            </div>
          </div>

          <div className="runner-meta">
            <div className={`timer-badge ${isTimerLow ? 'danger' : ''}`}>
              <Clock size={16} />
              <span>
                {remainingSeconds !== null
                  ? formatDuration(remainingSeconds)
                  : formatDuration(elapsedSeconds)}
              </span>
            </div>
            <button type="button" className="btn-primary btn-sm" onClick={handleRequestSubmit}>
              <Send size={15} />
              <span>Selesai</span>
            </button>
          </div>
        </div>
        <div className="runner-progress-bar">
          <div
            className="runner-progress-fill"
            style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }}
          />
        </div>
      </header>

      <main className="container runner-layout">
        <section className="question-pane">
          <div className="question-card">
            <div className="question-card-header">
              <div className="q-badges">
                <span className="q-number">Soal #{currentIndex + 1}</span>
                <span className="q-topic">{currentQuestion.topic}</span>
                <span className={`q-diff diff-${currentQuestion.difficulty.toLowerCase()}`}>
                  {currentQuestion.difficulty}
                </span>
              </div>
              <button
                type="button"
                className={`flag-btn ${flagged[currentQuestion.id] ? 'flagged' : ''}`}
                onClick={toggleFlag}
                title="Tandai Ragu-Ragu (Pintasan: F)"
              >
                <Flag size={15} />
                <span>{flagged[currentQuestion.id] ? 'Ragu-Ragu' : 'Tandai'}</span>
              </button>
            </div>

            <p className="question-text">{currentQuestion.question}</p>

            <div className="options-list" role="radiogroup" aria-label="Pilihan Jawaban">
              {currentQuestion.options.map((optText, idx) => {
                const isSelected = currentAnswer === idx;
                const isCorrect = idx === currentQuestion.answer_index;

                let stateClass = '';
                if (isPracticeRevealed) {
                  if (isCorrect) stateClass = 'opt-correct';
                  else if (isSelected && !isCorrect) stateClass = 'opt-wrong';
                } else if (isSelected) {
                  stateClass = 'opt-selected';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isPracticeRevealed}
                    className={`option-btn ${stateClass} ${isPracticeRevealed ? 'opt-locked' : ''}`}
                    onClick={() => handleSelectOption(idx)}
                  >
                    <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                    <span className="option-text">{optText}</span>
                    {isPracticeRevealed && isCorrect && (
                      <CheckCircle2 size={20} className="opt-icon correct" />
                    )}
                    {isPracticeRevealed && isSelected && !isCorrect && (
                      <XCircle size={20} className="opt-icon wrong" />
                    )}
                  </button>
                );
              })}
            </div>

            {isPracticeRevealed && (
              <div
                className={`instant-feedback ${
                  currentAnswer === currentQuestion.answer_index ? 'fb-correct' : 'fb-wrong'
                }`}
              >
                <div className="fb-header">
                  {currentAnswer === currentQuestion.answer_index ? (
                    <>
                      <CheckCircle2 size={20} />
                      <strong>Jawaban Anda Benar!</strong>
                    </>
                  ) : (
                    <>
                      <XCircle size={20} />
                      <strong>
                        Jawaban Kurang Tepat — Kunci: {OPTION_LETTERS[currentQuestion.answer_index]}
                      </strong>
                    </>
                  )}
                </div>

                <p className="fb-summary">{currentQuestion.explanation}</p>
                <div className="fb-ref">
                  <BookOpen size={14} />
                  <span>Rujukan Materi: {currentQuestion.reference}</span>
                </div>

                <div className="fb-options-rationale">
                  <h4>Analisis Keempat Opsi:</h4>
                  <ul>
                    {currentQuestion.option_explanations.map((exp, idx) => (
                      <li
                        key={idx}
                        className={
                          idx === currentQuestion.answer_index ? 'rat-correct' : 'rat-wrong'
                        }
                      >
                        <strong>{OPTION_LETTERS[idx]}.</strong> {exp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="question-nav-footer">
              <button
                type="button"
                className="btn-secondary"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft size={18} />
                <span>Sebelumnya</span>
              </button>

              <span className="shortcut-hint">
                Pintasan: <kbd>A</kbd>–<kbd>D</kbd> / <kbd>1</kbd>–<kbd>4</kbd> pilih •{' '}
                <kbd>←</kbd> <kbd>→</kbd> pindah • <kbd>F</kbd> ragu-ragu
              </span>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  <span>Berikutnya</span>
                  <ChevronRight size={18} />
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={handleRequestSubmit}>
                  <Send size={16} />
                  <span>Akhiri &amp; Lihat Hasil</span>
                </button>
              )}
            </div>
          </div>
        </section>

        <aside className="nav-sidebar" aria-label="Navigasi Nomor Soal">
          <div className="nav-sidebar-card">
            <h3>Navigasi Soal</h3>
            <div className="nav-stats-row">
              <span>Terjawab: {answeredCount}</span>
              <span>Kosong: {unansweredCount}</span>
              <span>Ragu: {flaggedCount}</span>
            </div>

            <div className="nav-grid">
              {questions.map((q, idx) => {
                const ans = answers[q.id];
                const isAnswered = ans !== undefined && ans !== null;
                const isFlagged = Boolean(flagged[q.id]);
                const isActive = idx === currentIndex;

                let cellClass = 'nav-cell';
                if (isActive) cellClass += ' active';
                if (config.mode === 'practice' && isAnswered) {
                  cellClass += ans === q.answer_index ? ' practice-correct' : ' practice-wrong';
                } else if (isFlagged) {
                  cellClass += ' flagged';
                } else if (isAnswered) {
                  cellClass += ' answered';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    className={cellClass}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Soal ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="nav-legend">
              <span>
                <i className="dot answered" /> Terjawab
              </span>
              <span>
                <i className="dot flagged" /> Ragu-Ragu
              </span>
              <span>
                <i className="dot empty" /> Kosong
              </span>
            </div>
          </div>
        </aside>
      </main>

      {showSubmitModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="modal-icon warning">
              <AlertTriangle size={24} />
            </div>
            <h3>Konfirmasi Selesai {config.mode === 'exam' ? 'Ujian' : 'Latihan'}</h3>
            <p>
              Anda telah menjawab <strong>{answeredCount}</strong> dari{' '}
              <strong>{questions.length}</strong> soal.
              {unansweredCount > 0 && (
                <>
                  {' '}
                  Masih terdapat <strong>{unansweredCount} soal kosong</strong>.
                </>
              )}
              {flaggedCount > 0 && (
                <>
                  {' '}
                  Ada <strong>{flaggedCount} soal ditandai Ragu-Ragu</strong>.
                </>
              )}
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowSubmitModal(false)}
              >
                Kembali Periksa
              </button>
              <button type="button" className="btn-primary" onClick={() => finalizeSession()}>
                Ya, Kumpulkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {showExitModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-box">
            <div className="modal-icon info">
              <HelpCircle size={24} />
            </div>
            <h3>Keluar dari Sesi Aktif?</h3>
            <p>Jawaban pada sesi yang sedang berjalan tidak akan dinilai jika Anda keluar sekarang.</p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowExitModal(false)}
              >
                Lanjutkan Sesi
              </button>
              <button type="button" className="btn-danger" onClick={onExit}>
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
