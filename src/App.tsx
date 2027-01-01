import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { findModuleBySlug, MODULES } from './data/modules';
import { ModuleMeta, RawQuestion, SessionConfig, SessionQuestion, SessionSummary } from './types';
import { isAccessGranted, revokeAccess } from './utils/access';
import {
  fisherYatesShuffle,
  getSeenIds,
  markSeenIds,
  prepareQuestionForSession,
  resetSeenIds,
  selectQuestionsForSession,
} from './utils/quiz';
import { AccessGate } from './components/AccessGate';
import { PortalView } from './components/PortalView';
import { ModuleSetupView } from './components/ModuleSetupView';
import { QuizRunnerView } from './components/QuizRunnerView';
import { ResultReviewView } from './components/ResultReviewView';

type AppStage = 'portal' | 'setup' | 'running' | 'result';

function parseSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/modul\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [authorized, setAuthorized] = useState<boolean>(() => isAccessGranted());

  const cacheRef = useRef<Record<string, RawQuestion[]>>({});
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});

  const [stage, setStage] = useState<AppStage>('portal');
  const [activeModule, setActiveModule] = useState<ModuleMeta | null>(null);
  const [moduleQuestions, setModuleQuestions] = useState<RawQuestion[]>([]);
  const [seenIds, setSeenIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [sessionKey, setSessionKey] = useState(0);
  const [sessionQuestions, setSessionQuestions] = useState<SessionQuestion[]>([]);
  const [sessionConfig, setSessionConfig] = useState<SessionConfig | null>(null);
  const [isRemedial, setIsRemedial] = useState(false);
  const [sessionSummary, setSessionSummary] = useState<SessionSummary | null>(null);

  const fetchModuleBank = useCallback(async (mod: ModuleMeta): Promise<RawQuestion[]> => {
    if (cacheRef.current[mod.slug]) {
      return cacheRef.current[mod.slug];
    }
    const res = await fetch(mod.dataFile);
    if (!res.ok) {
      throw new Error(`Gagal memuat bank soal modul ${mod.shortTitle} (HTTP ${res.status}).`);
    }
    const data: RawQuestion[] = await res.json();
    cacheRef.current[mod.slug] = data;
    setQuestionCounts((prev) => ({ ...prev, [mod.slug]: data.length }));
    return data;
  }, []);

  // Preload question counts ONLY after access code has been verified
  useEffect(() => {
    if (!authorized) return;
    let cancelled = false;
    Promise.all(
      MODULES.map(async (mod) => {
        try {
          const data = await fetchModuleBank(mod);
          return [mod.slug, data.length] as const;
        } catch {
          return [mod.slug, 0] as const;
        }
      }),
    ).then((entries) => {
      if (cancelled) return;
      const next: Record<string, number> = {};
      for (const [slug, count] of entries) {
        if (count > 0) next[slug] = count;
      }
      setQuestionCounts((prev) => ({ ...prev, ...next }));
    });
    return () => {
      cancelled = true;
    };
  }, [authorized, fetchModuleBank]);

  const openModule = useCallback(
    async (mod: ModuleMeta, pushHistory = true) => {
      setErrorMsg(null);
      setLoading(true);
      setActiveModule(mod);
      setSessionSummary(null);
      if (pushHistory) {
        window.history.pushState({ slug: mod.slug }, '', `/modul/${mod.slug}`);
      }
      try {
        const data = await fetchModuleBank(mod);
        setModuleQuestions(data);
        setSeenIds(getSeenIds(mod.storageKey));
        setStage('setup');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan memuat soal.');
        setStage('portal');
      } finally {
        setLoading(false);
      }
    },
    [fetchModuleBank],
  );

  // Sync initial URL and browser Back/Forward navigation ONLY when authorized
  useEffect(() => {
    if (!authorized) return;
    const syncFromUrl = () => {
      const slug = parseSlugFromPath(window.location.pathname);
      if (slug) {
        const found = findModuleBySlug(slug);
        if (found) {
          void openModule(found, false);
          return;
        }
      }
      setStage('portal');
      setActiveModule(null);
      setSessionSummary(null);
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [authorized, openModule]);

  const goHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setStage('portal');
    setActiveModule(null);
    setSessionSummary(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLockAccess = useCallback(() => {
    revokeAccess();
    setAuthorized(false);
    setStage('portal');
    setActiveModule(null);
    setSessionSummary(null);
  }, []);

  const handleResetSeen = useCallback(() => {
    if (!activeModule) return;
    resetSeenIds(activeModule.storageKey);
    setSeenIds([]);
  }, [activeModule]);

  const handleStartSession = useCallback(
    (config: SessionConfig) => {
      if (!activeModule) return;
      const topicSet = new Set(config.selectedTopics);
      const pool = moduleQuestions.filter((q) => topicSet.has(q.topic));
      if (pool.length === 0) return;

      const selected = selectQuestionsForSession(
        pool,
        config.questionCount,
        config.smartNonRepeat,
        seenIds,
      );

      setSessionConfig(config);
      setSessionQuestions(selected);
      setIsRemedial(false);
      setSessionSummary(null);
      setSessionKey((k) => k + 1);
      setStage('running');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeModule, moduleQuestions, seenIds],
  );

  const handleFinishSession = useCallback(
    (summary: SessionSummary) => {
      if (activeModule) {
        const completedIds = summary.questions.map((q) => q.id);
        const updated = markSeenIds(activeModule.storageKey, completedIds);
        setSeenIds(updated);
      }
      setSessionSummary(summary);
      setStage('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeModule],
  );

  const handleRetryWrong = useCallback(
    (wrongQuestions: SessionQuestion[]) => {
      if (!sessionConfig || wrongQuestions.length === 0) return;
      const reshuffled = fisherYatesShuffle(wrongQuestions).map((q) =>
        prepareQuestionForSession(q),
      );
      setSessionQuestions(reshuffled);
      setIsRemedial(true);
      setSessionSummary(null);
      setSessionKey((k) => k + 1);
      setStage('running');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sessionConfig],
  );

  if (!authorized) {
    return <AccessGate onAuthorized={() => setAuthorized(true)} />;
  }

  return (
    <div className="app-shell">
      {errorMsg && (
        <div className="global-error container">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
          <button type="button" onClick={() => setErrorMsg(null)}>
            Tutup
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-screen">
          <Loader2 size={36} className="spin" />
          <p>Memuat bank soal modul...</p>
        </div>
      ) : stage === 'portal' ? (
        <PortalView
          questionCounts={questionCounts}
          onSelectModule={(mod) => void openModule(mod, true)}
          onLockAccess={handleLockAccess}
        />
      ) : stage === 'setup' && activeModule ? (
        <ModuleSetupView
          moduleMeta={activeModule}
          questions={moduleQuestions}
          seenIds={seenIds}
          onBack={goHome}
          onResetSeen={handleResetSeen}
          onStart={handleStartSession}
        />
      ) : stage === 'running' && activeModule && sessionConfig ? (
        <QuizRunnerView
          key={sessionKey}
          moduleMeta={activeModule}
          questions={sessionQuestions}
          config={sessionConfig}
          isRemedial={isRemedial}
          onExit={() => setStage('setup')}
          onFinish={handleFinishSession}
        />
      ) : stage === 'result' && activeModule && sessionSummary ? (
        <ResultReviewView
          moduleMeta={activeModule}
          summary={sessionSummary}
          onBackToSetup={() => {
            setStage('setup');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onBackToPortal={goHome}
          onRetryWrong={handleRetryWrong}
        />
      ) : null}

      {stage !== 'running' && (
        <footer className="app-footer">
          <div className="container footer-inner">
            <span>General Banking Mock Test • Single-Module Isolation Architecture</span>
            <span>Sumber: 10 Modul Ringkasan Materi Inti SKKNI General Banking (Non-Pengayaan)</span>
          </div>
        </footer>
      )}
    </div>
  );
}
