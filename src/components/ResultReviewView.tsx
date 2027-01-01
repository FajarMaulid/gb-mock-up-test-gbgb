import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  FileDown,
  FileText,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ModuleMeta, SessionQuestion, SessionSummary } from '../types';
import { computeTopicStats, formatDuration, OPTION_LETTERS } from '../utils/quiz';

interface ResultReviewViewProps {
  moduleMeta: ModuleMeta;
  summary: SessionSummary;
  onBackToSetup: () => void;
  onBackToPortal: () => void;
  onRetryWrong: (wrongQuestions: SessionQuestion[]) => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'unanswered';

export function ResultReviewView({
  moduleMeta,
  summary,
  onBackToSetup,
  onBackToPortal,
  onRetryWrong,
}: ResultReviewViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    const wrongList: SessionQuestion[] = [];

    for (const q of summary.questions) {
      const ans = summary.answers[q.id];
      if (ans === undefined || ans === null) {
        unanswered += 1;
        wrongList.push(q);
      } else if (ans === q.answer_index) {
        correct += 1;
      } else {
        wrong += 1;
        wrongList.push(q);
      }
    }

    const total = summary.questions.length;
    const score = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = score >= summary.config.passingGrade;
    return { total, correct, wrong, unanswered, score, passed, wrongList };
  }, [summary]);

  const topicStats = useMemo(
    () => computeTopicStats(summary.questions, summary.answers),
    [summary],
  );

  const filteredQuestions = useMemo(() => {
    return summary.questions.filter((q) => {
      const ans = summary.answers[q.id];
      if (filter === 'all') return true;
      if (filter === 'correct') return ans === q.answer_index;
      if (filter === 'unanswered') return ans === undefined || ans === null;
      return ans !== undefined && ans !== null && ans !== q.answer_index;
    });
  }, [filter, summary]);

  return (
    <div className="result-page container">
      <div className="result-top-actions">
        <button type="button" className="back-link" onClick={onBackToPortal}>
          <ArrowLeft size={18} />
          <span>Portal Modul</span>
        </button>
        <button type="button" className="btn-secondary" onClick={onBackToSetup}>
          <RotateCcw size={16} />
          <span>Sesi Baru Modul Ini</span>
        </button>
      </div>

      <section className={`score-hero ${stats.passed ? 'passed' : 'failed'}`}>
        <div className="score-hero-left">
          <span className="score-badge">
            <Award size={16} />
            {stats.passed ? 'LULUS' : 'BELUM LULUS'} (Batas: {summary.config.passingGrade}%)
          </span>
          <h1>{moduleMeta.title}</h1>
          <p>
            {summary.isRemedial ? 'Hasil Sesi Remedial • ' : ''}
            {summary.config.mode === 'exam' ? 'Mode Ujian CBT' : 'Mode Latihan'} • Durasi{' '}
            {formatDuration(summary.elapsedSeconds)}
          </p>

          <div className="score-action-row">
            {stats.wrongList.length > 0 && (
              <button
                type="button"
                className="btn-remedial"
                onClick={() => onRetryWrong(stats.wrongList)}
              >
                <RefreshCw size={17} />
                <span>Latih Ulang Soal yang Salah ({stats.wrongList.length})</span>
              </button>
            )}
            <button type="button" className="btn-secondary" onClick={onBackToSetup}>
              Atur Sesi Berikutnya
            </button>
            <a
              href={moduleMeta.materials.mdFile}
              download={moduleMeta.materials.mdDownloadName}
              className="btn-hero-download"
            >
              <FileText size={16} />
              <span>Materi (.md)</span>
            </a>
            <a
              href={moduleMeta.materials.pdfFile}
              download={moduleMeta.materials.pdfDownloadName}
              className="btn-hero-download"
            >
              <FileDown size={16} />
              <span>Materi (.pdf)</span>
            </a>
          </div>
        </div>

        <div className="score-dial">
          <div className="score-value">{stats.score}%</div>
          <div className="score-sub">
            {stats.correct} / {stats.total} Benar
          </div>
        </div>
      </section>

      <section className="result-metrics-grid">
        <div className="metric-card green">
          <CheckCircle2 size={20} />
          <div>
            <strong>{stats.correct}</strong>
            <span>Benar</span>
          </div>
        </div>
        <div className="metric-card red">
          <XCircle size={20} />
          <div>
            <strong>{stats.wrong}</strong>
            <span>Salah</span>
          </div>
        </div>
        <div className="metric-card amber">
          <HelpCircle size={20} />
          <div>
            <strong>{stats.unanswered}</strong>
            <span>Kosong</span>
          </div>
        </div>
        <div className="metric-card blue">
          <Clock size={20} />
          <div>
            <strong>{formatDuration(summary.elapsedSeconds)}</strong>
            <span>Total Durasi</span>
          </div>
        </div>
      </section>

      <section className="topic-breakdown-card">
        <div className="card-heading">
          <BarChart3 size={19} />
          <h2>Analisis Akurasi per Bab / Topik</h2>
        </div>
        <div className="topic-bars">
          {topicStats.map((t) => {
            const level =
              t.accuracy >= summary.config.passingGrade
                ? 'good'
                : t.accuracy >= 50
                  ? 'warn'
                  : 'bad';
            return (
              <div key={t.topic} className="topic-bar-row">
                <div className="topic-bar-meta">
                  <span>{t.topic}</span>
                  <strong>
                    {t.correct}/{t.total} ({t.accuracy}%)
                  </strong>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${level}`} style={{ width: `${t.accuracy}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="review-section">
        <div className="review-header">
          <h2>Pembahasan Soal &amp; Analisis Opsi</h2>
          <div className="chip-row">
            <button
              type="button"
              className={`chip-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Semua ({stats.total})
            </button>
            <button
              type="button"
              className={`chip-btn ${filter === 'wrong' ? 'active' : ''}`}
              onClick={() => setFilter('wrong')}
            >
              Salah Saja ({stats.wrong})
            </button>
            <button
              type="button"
              className={`chip-btn ${filter === 'correct' ? 'active' : ''}`}
              onClick={() => setFilter('correct')}
            >
              Benar Saja ({stats.correct})
            </button>
            {stats.unanswered > 0 && (
              <button
                type="button"
                className={`chip-btn ${filter === 'unanswered' ? 'active' : ''}`}
                onClick={() => setFilter('unanswered')}
              >
                Kosong ({stats.unanswered})
              </button>
            )}
          </div>
        </div>

        <div className="review-list">
          {filteredQuestions.map((q) => {
            const seqIdx = summary.questions.findIndex((item) => item.id === q.id);
            const userAns = summary.answers[q.id];
            const isCorrect = userAns === q.answer_index;
            const isUnanswered = userAns === undefined || userAns === null;

            return (
              <article
                key={q.id}
                className={`review-card ${
                  isCorrect ? 'rev-correct' : isUnanswered ? 'rev-empty' : 'rev-wrong'
                }`}
              >
                <div className="review-card-top">
                  <div className="q-badges">
                    <span className="q-number">Soal #{seqIdx + 1}</span>
                    <span className="q-topic">{q.topic}</span>
                    <span className={`q-diff diff-${q.difficulty.toLowerCase()}`}>
                      {q.difficulty}
                    </span>
                  </div>
                  <span className="rev-status">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={16} /> Benar
                      </>
                    ) : isUnanswered ? (
                      <>
                        <HelpCircle size={16} /> Kosong
                      </>
                    ) : (
                      <>
                        <XCircle size={16} /> Salah
                      </>
                    )}
                  </span>
                </div>

                <p className="review-question">{q.question}</p>

                <div className="review-options">
                  {q.options.map((optText, idx) => {
                    const isOptCorrect = idx === q.answer_index;
                    const isUserPick = idx === userAns;
                    let cls = 'rev-opt';
                    if (isOptCorrect) cls += ' is-correct';
                    else if (isUserPick) cls += ' is-wrong-pick';

                    return (
                      <div key={idx} className={cls}>
                        <div className="rev-opt-main">
                          <span className="option-letter">{OPTION_LETTERS[idx]}</span>
                          <span>{optText}</span>
                          {isOptCorrect && <span className="tag-key">Kunci</span>}
                          {isUserPick && !isOptCorrect && (
                            <span className="tag-user">Jawaban Anda</span>
                          )}
                        </div>
                        <p className="rev-opt-exp">{q.option_explanations[idx]}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="review-summary-box">
                  <p>
                    <strong>Ringkasan Konsep:</strong> {q.explanation}
                  </p>
                  <div className="fb-ref">
                    <BookOpen size={14} />
                    <span>Rujukan: {q.reference}</span>
                  </div>
                </div>
              </article>
            );
          })}

          {filteredQuestions.length === 0 && (
            <div className="empty-state">Tidak ada soal pada kategori filter ini.</div>
          )}
        </div>
      </section>
    </div>
  );
}
