import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileDown,
  FileText,
  GraduationCap,
  Layers,
  Lock,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { MODULE_CATEGORIES, MODULES } from '../data/modules';
import { ModuleMeta } from '../types';
import { getSeenIds } from '../utils/quiz';

interface PortalViewProps {
  questionCounts: Record<string, number>;
  onSelectModule: (mod: ModuleMeta) => void;
  onLockAccess: () => void;
}

export function PortalView({ questionCounts, onSelectModule, onLockAccess }: PortalViewProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua Kategori');

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MODULES.filter((m) => {
      const matchCat = activeCategory === 'Semua Kategori' || m.category === activeCategory;
      const matchQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [search, activeCategory]);

  const totalQuestions = useMemo(
    () => Object.values(questionCounts).reduce((acc, n) => acc + n, 0),
    [questionCounts],
  );

  const totalSeen = useMemo(
    () =>
      MODULES.reduce((acc, mod) => {
        const maxCount = questionCounts[mod.slug] ?? 0;
        const seen = getSeenIds(mod.storageKey).length;
        return acc + (maxCount > 0 ? Math.min(seen, maxCount) : seen);
      }, 0),
    [questionCounts],
  );

  return (
    <div className="portal-page">
      <header className="hero-banner">
        <div className="container hero-inner">
          <div className="hero-top-row">
            <div className="hero-badge">
              <ShieldCheck size={16} />
              <span>Single-Module Isolation • Materi Inti SKKNI General Banking</span>
            </div>
            <button
              type="button"
              className="lock-access-btn"
              onClick={onLockAccess}
              title="Kunci kembali akses website"
            >
              <Lock size={14} />
              <span>Kunci Akses</span>
            </button>
          </div>
          <h1>Portal Latihan Ujian General Banking</h1>
          <p className="hero-subtitle">
            Simulasi ujian pilihan ganda interaktif untuk 10 modul kompetensi perbankan umum.
            Setiap modul terisolasi mandiri dengan bank soal, pembahasan per opsi, dan pelacakan
            progres <em>Smart Non-Repeat</em> terpisah.
          </p>

          <div className="hero-stats">
            <div className="hero-stat-card">
              <Layers size={20} />
              <div>
                <strong>10 Modul</strong>
                <span>Unit Kompetensi SKKNI</span>
              </div>
            </div>
            <div className="hero-stat-card">
              <BookOpen size={20} />
              <div>
                <strong>{totalQuestions > 0 ? `${totalQuestions} Soal` : 'Memuat...'}</strong>
                <span>100% Materi Inti (Non-Pengayaan)</span>
              </div>
            </div>
            <div className="hero-stat-card">
              <GraduationCap size={20} />
              <div>
                <strong>
                  {totalSeen} / {totalQuestions || '—'}
                </strong>
                <span>Soal Pernah Dikerjakan</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container portal-main">
        <section className="portal-controls" aria-label="Filter dan Pencarian Modul">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama modul, kode SKKNI, atau topik..."
              aria-label="Cari modul"
            />
          </div>

          <div className="category-pills" role="tablist" aria-label="Kategori Modul">
            {MODULE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`pill-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <section className="module-grid" aria-label="Daftar Modul Ujian">
          {filteredModules.map((mod) => {
            const origIndex = MODULES.findIndex((m) => m.slug === mod.slug) + 1;
            const count = questionCounts[mod.slug] ?? 0;
            const seenCount = Math.min(getSeenIds(mod.storageKey).length, count || 999);
            const pct = count > 0 ? Math.round((seenCount / count) * 100) : 0;

            return (
              <article
                key={mod.slug}
                className="module-card"
                style={{ '--card-accent': mod.accentColor } as React.CSSProperties}
              >
                <div className="module-card-top">
                  <span className="module-index">Modul {String(origIndex).padStart(2, '0')}</span>
                  <span className="module-code">{mod.code}</span>
                </div>

                <h2 className="module-title">{mod.title}</h2>
                <span className="module-category">{mod.category}</span>
                <p className="module-desc">{mod.description}</p>

                <div className="module-progress-wrap">
                  <div className="module-progress-meta">
                    <span>
                      {count > 0 ? `${count} soal tersedia` : 'Memuat bank soal...'}
                    </span>
                    <span className="seen-label">
                      <CheckCircle2 size={14} />
                      {seenCount}/{count || '—'} dikerjakan ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="module-card-actions">
                  <button
                    type="button"
                    className="btn-primary module-launch-btn"
                    onClick={() => onSelectModule(mod)}
                  >
                    <span>Buka Mock Test</span>
                    <ChevronRight size={18} />
                  </button>

                  <div className="material-download-row" aria-label={`Unduh materi ${mod.shortTitle}`}>
                    <span className="material-download-label">Unduh Materi:</span>
                    <div className="material-download-links">
                      <a
                        href={mod.materials.mdFile}
                        download={mod.materials.mdDownloadName}
                        className="btn-download btn-download-md"
                        title={`Unduh ${mod.materials.mdDownloadName}`}
                      >
                        <FileText size={14} />
                        <span>MD</span>
                      </a>
                      <a
                        href={mod.materials.pdfFile}
                        download={mod.materials.pdfDownloadName}
                        className="btn-download btn-download-pdf"
                        title={`Unduh ${mod.materials.pdfDownloadName}`}
                      >
                        <FileDown size={14} />
                        <span>PDF</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {filteredModules.length === 0 && (
          <div className="empty-state">
            <p>Tidak ada modul yang cocok dengan pencarian &ldquo;{search}&rdquo;.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setSearch('');
                setActiveCategory('Semua Kategori');
              }}
            >
              Reset Filter
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
