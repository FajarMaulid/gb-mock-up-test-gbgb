import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Clock,
  FileDown,
  FileText,
  Filter,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { ModuleMeta, QuizMode, RawQuestion, SessionConfig, TimerOption } from '../types';

interface ModuleSetupViewProps {
  moduleMeta: ModuleMeta;
  questions: RawQuestion[];
  seenIds: number[];
  onBack: () => void;
  onResetSeen: () => void;
  onStart: (config: SessionConfig) => void;
}

const COUNT_OPTIONS: Array<number | 'all'> = [10, 20, 30, 50, 100, 'all'];
const PASSING_GRADES = [65, 70, 75, 80, 85];

export function ModuleSetupView({
  moduleMeta,
  questions,
  seenIds,
  onBack,
  onResetSeen,
  onStart,
}: ModuleSetupViewProps) {
  const topics = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of questions) {
      map.set(q.topic, (map.get(q.topic) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [questions]);

  const [mode, setMode] = useState<QuizMode>('exam');
  const [questionCount, setQuestionCount] = useState<number | 'all'>(20);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(() =>
    topics.map((t) => t.name),
  );
  const [timerOption, setTimerOption] = useState<TimerOption>('1m');
  const [smartNonRepeat, setSmartNonRepeat] = useState<boolean>(true);
  const [passingGrade, setPassingGrade] = useState<number>(75);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const filteredPool = useMemo(() => {
    if (selectedTopics.length === 0) return [];
    const set = new Set(selectedTopics);
    return questions.filter((q) => set.has(q.topic));
  }, [questions, selectedTopics]);

  const seenSet = useMemo(() => new Set(seenIds), [seenIds]);
  const unseenInPool = useMemo(
    () => filteredPool.filter((q) => !seenSet.has(q.id)).length,
    [filteredPool, seenSet],
  );

  const effectiveCount =
    questionCount === 'all'
      ? filteredPool.length
      : Math.min(questionCount, filteredPool.length);

  const seenPct =
    questions.length > 0
      ? Math.round((Math.min(seenIds.length, questions.length) / questions.length) * 100)
      : 0;

  const toggleTopic = (topicName: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName) ? prev.filter((t) => t !== topicName) : [...prev, topicName],
    );
  };

  const handleStart = () => {
    if (filteredPool.length === 0) return;
    onStart({
      mode,
      questionCount,
      selectedTopics,
      timerOption,
      smartNonRepeat,
      passingGrade,
    });
  };

  return (
    <div className="setup-page container">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={18} />
        <span>Kembali ke Portal Modul</span>
      </button>

      <header
        className="setup-header"
        style={{ '--card-accent': moduleMeta.accentColor } as React.CSSProperties}
      >
        <div className="setup-header-badges">
          <span className="badge-code">{moduleMeta.code}</span>
          <span className="badge-cat">{moduleMeta.category}</span>
          <span className="badge-count">{questions.length} Soal Unik</span>
        </div>
        <h1>{moduleMeta.title}</h1>
        <p>{moduleMeta.description}</p>

        <div className="setup-materials-bar">
          <div className="setup-materials-info">
            <strong>Materi Referensi Modul</strong>
            <span>Unduh ringkasan materi resmi modul ini dalam format Markdown (.md) atau PDF (.pdf).</span>
          </div>
          <div className="setup-materials-actions">
            <a
              href={moduleMeta.materials.mdFile}
              download={moduleMeta.materials.mdDownloadName}
              className="btn-download btn-download-md btn-download-lg"
            >
              <FileText size={16} />
              <span>Unduh Ringkasan (.md)</span>
            </a>
            <a
              href={moduleMeta.materials.pdfFile}
              download={moduleMeta.materials.pdfDownloadName}
              className="btn-download btn-download-pdf btn-download-lg"
            >
              <FileDown size={16} />
              <span>Unduh Ringkasan (.pdf)</span>
            </a>
          </div>
        </div>

        <div className="snr-banner">
          <div className="snr-info">
            <div className="snr-title-row">
              <strong>
                <Sparkles size={16} /> Progres Eksplorasi Bank Soal (Smart Non-Repeat)
              </strong>
              <span>
                {Math.min(seenIds.length, questions.length)} / {questions.length} soal ({seenPct}%)
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${seenPct}%` }} />
            </div>
            <small>
              Riwayat disimpan khusus untuk modul ini di browser Anda (kunci:{' '}
              <code>{moduleMeta.storageKey}</code>).
            </small>
          </div>

          <div className="snr-actions">
            {!confirmReset ? (
              <button
                type="button"
                className="btn-outline-danger"
                onClick={() => setConfirmReset(true)}
                disabled={seenIds.length === 0}
              >
                <RotateCcw size={15} />
                <span>Reset Riwayat</span>
              </button>
            ) : (
              <div className="confirm-inline">
                <span>Yakin reset?</span>
                <button
                  type="button"
                  className="btn-danger-sm"
                  onClick={() => {
                    onResetSeen();
                    setConfirmReset(false);
                  }}
                >
                  Ya
                </button>
                <button
                  type="button"
                  className="btn-secondary-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="setup-grid">
        <div className="setup-card">
          <div className="setup-card-title">
            <Sliders size={18} />
            <h2>Pengaturan Sesi</h2>
          </div>

          <div className="field-group">
            <label className="field-label">Mode Pengerjaan</label>
            <div className="mode-cards">
              <button
                type="button"
                className={`mode-card ${mode === 'exam' ? 'active' : ''}`}
                onClick={() => setMode('exam')}
              >
                <Shield size={20} />
                <div>
                  <strong>Mode Ujian (Simulasi CBT)</strong>
                  <span>
                    Grid navigasi soal, tanda Ragu-Ragu, skor &amp; pembahasan tampil di akhir sesi.
                  </span>
                </div>
              </button>
              <button
                type="button"
                className={`mode-card ${mode === 'practice' ? 'active' : ''}`}
                onClick={() => setMode('practice')}
              >
                <BookOpenCheck size={20} />
                <div>
                  <strong>Mode Latihan (Instant Feedback)</strong>
                  <span>
                    Langsung menampilkan benar/salah, analisis 4 opsi, dan rujukan bab setelah
                    memilih.
                  </span>
                </div>
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Jumlah Soal</label>
            <div className="chip-row">
              {COUNT_OPTIONS.map((opt) => {
                const label = opt === 'all' ? `Semua (${filteredPool.length})` : `${opt} Soal`;
                const disabled = opt !== 'all' && filteredPool.length < opt;
                return (
                  <button
                    key={String(opt)}
                    type="button"
                    disabled={disabled}
                    className={`chip-btn ${questionCount === opt ? 'active' : ''}`}
                    onClick={() => setQuestionCount(opt)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">
              <Clock size={15} /> Pengaturan Waktu (Timer)
            </label>
            <div className="chip-row">
              <button
                type="button"
                className={`chip-btn ${timerOption === '1m' ? 'active' : ''}`}
                onClick={() => setTimerOption('1m')}
              >
                1 menit / soal ({effectiveCount} mnt)
              </button>
              <button
                type="button"
                className={`chip-btn ${timerOption === '1.5m' ? 'active' : ''}`}
                onClick={() => setTimerOption('1.5m')}
              >
                1,5 menit / soal ({Math.ceil(effectiveCount * 1.5)} mnt)
              </button>
              <button
                type="button"
                className={`chip-btn ${timerOption === 'none' ? 'active' : ''}`}
                onClick={() => setTimerOption('none')}
              >
                Tanpa Batas Waktu
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Passing Grade (Batas Kelulusan)</label>
            <div className="chip-row">
              {PASSING_GRADES.map((pg) => (
                <button
                  key={pg}
                  type="button"
                  className={`chip-btn ${passingGrade === pg ? 'active' : ''}`}
                  onClick={() => setPassingGrade(pg)}
                >
                  {pg}%
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label className="toggle-row">
              <input
                type="checkbox"
                checked={smartNonRepeat}
                onChange={(e) => setSmartNonRepeat(e.target.checked)}
              />
              <div>
                <strong>Aktifkan Smart Non-Repeat</strong>
                <span>
                  Memprioritaskan {unseenInPool} soal yang belum pernah dikerjakan pada bab
                  terpilih. Jika habis, otomatis dilengkapi dari soal teracak tanpa error.
                </span>
              </div>
            </label>
          </div>
        </div>

        <div className="setup-card">
          <div className="setup-card-title space-between">
            <div className="title-inline">
              <Filter size={18} />
              <h2>Filter Bab / Topik</h2>
            </div>
            <div className="topic-bulk-actions">
              <button
                type="button"
                className="text-btn"
                onClick={() => setSelectedTopics(topics.map((t) => t.name))}
              >
                Pilih Semua
              </button>
              <span>•</span>
              <button type="button" className="text-btn" onClick={() => setSelectedTopics([])}>
                Kosongkan
              </button>
            </div>
          </div>

          <div className="topic-list">
            {topics.map((topic) => {
              const checked = selectedTopics.includes(topic.name);
              return (
                <label key={topic.name} className={`topic-item ${checked ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTopic(topic.name)}
                  />
                  <span className="topic-name">{topic.name}</span>
                  <span className="topic-count">{topic.count} soal</span>
                </label>
              );
            })}
          </div>

          <div className="start-summary">
            <div>
              <strong>Ringkasan Sesi:</strong> {effectiveCount} soal •{' '}
              {mode === 'exam' ? 'Mode Ujian CBT' : 'Mode Latihan'} •{' '}
              {timerOption === 'none'
                ? 'Tanpa Timer'
                : `${timerOption === '1m' ? effectiveCount : Math.ceil(effectiveCount * 1.5)} menit`}
            </div>
            <button
              type="button"
              className="btn-primary btn-lg"
              disabled={effectiveCount === 0}
              onClick={handleStart}
            >
              <Play size={18} />
              <span>Mulai {mode === 'exam' ? 'Ujian' : 'Latihan'} Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
