import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Download,
  FileText,
  FolderOpen,
  Home,
  Moon,
  PanelLeft,
  Sun,
  Target,
  Upload,
} from 'lucide-react';
import { useStudyState } from './hooks/useStudyState';
import { usePwaInstall } from './hooks/usePwaInstall';
import { HomeView } from './components/HomeView';
import { ExamReviewSheetView } from './components/ExamReviewSheetView';
import { LearnItView } from './components/LearnItView';
import { PracticeExamView } from './components/PracticeExamView';
import { MissedBucketView } from './components/MissedBucketView';
import { SourcesView } from './components/SourcesView';
import { getTopicById } from './data/topics';

const THEME_STORAGE_KEY = 'study-forge-theme-v2';

export const App: React.FC = () => {
  const {
    state,
    allSources,
    setActiveTab,
    selectTopic,
    setDepth,
    openCitation,
    setViewerPage,
    setViewerSource,
    rotateViewer,
    markQuickCheckResult,
    startPracticeExam,
    updateExamResponse,
    setExamQuestionIndex,
    submitPracticeExam,
    recordConceptPracticeResult,
    closeActiveExamToLauncher,
    deleteExamAttempt,
    viewPastExam,
    startDrillForTopic,
    setDrillDraftInput,
    toggleDrillHint,
    submitDrillAnswer,
    advanceDrillProblem,
    exitDrill,
    addUploadedSource,
    removeUploadedSource,
    resetProgress,
  } = useStudyState();

  const pwa = usePwaInstall();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [learnFocusMode, setLearnFocusMode] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f8f8f5' : '#161719');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (state.activeTab !== 'learn') {
      setLearnFocusMode(false);
    }
  }, [state.activeTab]);

  useEffect(() => {
    if (!learnFocusMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLearnFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [learnFocusMode]);

  const unmasteredCount = Object.values(state.missedBucket).filter((b) => !b.mastered).length;
  // Auto-compact sidebar on Learn It so the 3-pane desktop layout gets maximum horizontal room
  const isCompactSidebar = sidebarCollapsed || state.activeTab === 'learn';

  const handleOpenTopic = (topicId: string) => {
    selectTopic(topicId);
    const t = getTopicById(topicId);
    if (t?.citations[0]) {
      openCitation(t.citations[0].sourceId, t.citations[0].pdfPage, t.citations[0].label, 'learn');
    } else {
      setActiveTab('learn');
    }
  };

  const toggleTheme = () => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'));

  const isDistractionFree = state.activeTab === 'learn' && learnFocusMode;

  return (
    <div className={`app-layout ${isDistractionFree ? 'distraction-free' : ''}`}>
      {/* Desktop Left Rail modeled on Study-Forge-Course-Home */}
      {!isDistractionFree && (
        <aside className={`sidebar ${isCompactSidebar ? 'compact' : ''}`} aria-label="Study Forge navigation">
        <div className="sidebar-header">
          <button
            type="button"
            className="brand-btn"
            onClick={() => setActiveTab('home')}
            aria-label="Study Forge Home"
            title="Study Forge — Home"
          >
            <span className="brand-monogram" aria-hidden="true">✦</span>
            {!isCompactSidebar && (
              <span className="brand-meta">
                <span className="brand-name">Study Forge</span>
                <span className="brand-sub">GEOG 104</span>
              </span>
            )}
          </button>

          {!isCompactSidebar && (
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: 5 }}
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeft size={15} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {!isCompactSidebar && <div className="sidebar-section-label">GEOG 104</div>}

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
            title="Course home"
          >
            <span className="sidebar-link-main">
              <Home size={16} />
              {!isCompactSidebar && <span>Course home</span>}
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'review' ? 'active' : ''}`}
            onClick={() => setActiveTab('review')}
            title="Full Exam Review — all charts, keys & formulas"
          >
            <span className="sidebar-link-main">
              <FileText size={16} />
              {!isCompactSidebar && <span>Full Review</span>}
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'learn' ? 'active' : ''}`}
            onClick={() => setActiveTab('learn')}
            title="Learn It"
          >
            <span className="sidebar-link-main">
              <BookOpen size={16} />
              {!isCompactSidebar && <span>Learn It</span>}
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'exam' ? 'active' : ''}`}
            onClick={() => setActiveTab('exam')}
            title="Practice Exam"
          >
            <span className="sidebar-link-main">
              <ClipboardCheck size={16} />
              {!isCompactSidebar && <span>Practice Exam</span>}
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'bucket' ? 'active' : ''}`}
            onClick={() => setActiveTab('bucket')}
            title="Missed Bucket"
          >
            <span className="sidebar-link-main">
              <Target size={16} />
              {!isCompactSidebar && <span>Missed Bucket</span>}
            </span>
            {unmasteredCount > 0 && <span className="nav-count">{unmasteredCount}</span>}
          </button>

          <button
            type="button"
            className={`sidebar-link ${state.activeTab === 'sources' ? 'active' : ''}`}
            onClick={() => setActiveTab('sources')}
            title="Sources"
          >
            <span className="sidebar-link-main">
              <FolderOpen size={16} />
              {!isCompactSidebar && <span>Sources</span>}
            </span>
          </button>

          {isCompactSidebar && state.activeTab !== 'learn' && (
            <button
              type="button"
              className="sidebar-link"
              style={{ marginTop: 8 }}
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeft size={16} />
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="rail-util-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            {!isCompactSidebar && <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>}
          </button>

          {!pwa.isInstalled && (
            <button
              type="button"
              className="rail-util-btn"
              onClick={() => {
                if (pwa.canDirectInstall) {
                  void pwa.triggerInstall();
                } else {
                  setActiveTab('sources');
                }
              }}
              title="Install Study Forge as an offline app"
            >
              <Download size={15} />
              {!isCompactSidebar && <span>Install app</span>}
            </button>
          )}
        </div>
      </aside>
      )}

      {/* Mobile Header (<=860px) */}
      {!isDistractionFree && (
      <header className="mobile-header">
        <div className="mobile-header-top">
          <button type="button" className="brand-btn" onClick={() => setActiveTab('home')} aria-label="Study Forge Home">
            <span className="brand-monogram" style={{ width: 26, height: 26, fontSize: 13 }}>✦</span>
            <span className="brand-name" style={{ fontSize: 16 }}>Study Forge</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="subtle mono" style={{ fontSize: 11.5 }}>GEOG 104</span>
            <button
              type="button"
              className="btn-ghost"
              style={{ padding: 6 }}
              onClick={toggleTheme}
              aria-label="Toggle light or dark theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>

        <nav className="mobile-nav-grid" aria-label="Mobile navigation">
          <button
            type="button"
            className={`mobile-nav-btn ${state.activeTab === 'review' ? 'active' : ''}`}
            onClick={() => setActiveTab('review')}
          >
            <FileText size={15} />
            <span>Review</span>
          </button>

          <button
            type="button"
            className={`mobile-nav-btn ${state.activeTab === 'learn' ? 'active' : ''}`}
            onClick={() => setActiveTab('learn')}
          >
            <BookOpen size={15} />
            <span>Learn It</span>
          </button>

          <button
            type="button"
            className={`mobile-nav-btn ${state.activeTab === 'exam' ? 'active' : ''}`}
            onClick={() => setActiveTab('exam')}
          >
            <ClipboardCheck size={15} />
            <span>Practice Exam</span>
          </button>

          <button
            type="button"
            className={`mobile-nav-btn ${state.activeTab === 'bucket' ? 'active' : ''}`}
            onClick={() => setActiveTab('bucket')}
          >
            <Target size={15} />
            <span>Missed Bucket</span>
            {unmasteredCount > 0 && <span className="nav-count">{unmasteredCount}</span>}
          </button>

          <button
            type="button"
            className={`mobile-nav-btn ${state.activeTab === 'sources' ? 'active' : ''}`}
            onClick={() => setActiveTab('sources')}
          >
            <FolderOpen size={15} />
            <span>Sources</span>
          </button>
        </nav>
      </header>
      )}

      {/* Main Column */}
      <div className="app-body">
        {!isDistractionFree && (
        <header className="course-topbar">
          <div className="course-topbar-left">
            {state.activeTab !== 'home' && (
              <button type="button" className="pill-btn" onClick={() => setActiveTab('home')}>
                <ArrowLeft size={13} />
                Course home
              </button>
            )}
            <span className="course-title-crumb">GEOG 104 / Lab Exam 2</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {!pwa.isOnline && <span className="label-tag warn">Offline mode</span>}
            {state.activeTab !== 'review' && (
              <button type="button" className="pill-btn" onClick={() => setActiveTab('review')}>
                <FileText size={13} />
                Full Exam Review
              </button>
            )}
            <button type="button" className="pill-btn" onClick={() => setActiveTab('sources')}>
              <Upload size={13} />
              Sources ({allSources.length})
            </button>
          </div>
        </header>
        )}

        <div className="main-area">
          {state.activeTab === 'home' && (
            <HomeView
              state={state}
              sources={allSources}
              onNavigate={setActiveTab}
              onStartTopic={handleOpenTopic}
              onStartDrill={startDrillForTopic}
              onResumeExam={() => setActiveTab('exam')}
              onReviewLatestExam={() => {
                if (state.activeExam?.status === 'submitted') {
                  setActiveTab('exam');
                } else if (state.examHistory[0]) {
                  viewPastExam(state.examHistory[0]);
                } else {
                  setActiveTab('exam');
                }
              }}
              onOpenSourcePage={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'sources')}
            />
          )}

          {state.activeTab === 'review' && (
            <ExamReviewSheetView
              state={state}
              onOpenTopic={handleOpenTopic}
              onStartDrill={startDrillForTopic}
              onStartExam={(variant, mode) => {
                startPracticeExam(variant, mode);
                setActiveTab('exam');
              }}
              onOpenCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'sources')}
            />
          )}

          {state.activeTab === 'learn' && (
            <LearnItView
              state={state}
              sources={allSources}
              focusMode={learnFocusMode}
              onToggleFocusMode={() => setLearnFocusMode((f) => !f)}
              onSelectTopic={selectTopic}
              onSetDepth={setDepth}
              onOpenCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label)}
              onViewerSourceChange={setViewerSource}
              onViewerPageChange={setViewerPage}
              onViewerRotate={rotateViewer}
              onQuickCheckResult={markQuickCheckResult}
              onStartDrill={startDrillForTopic}
            />
          )}

          {state.activeTab === 'exam' && (
            <PracticeExamView
              state={state}
              onStartExam={startPracticeExam}
              onUpdateResponse={updateExamResponse}
              onSetQuestionIndex={setExamQuestionIndex}
              onSubmitExam={submitPracticeExam}
              onRecordConceptResult={recordConceptPracticeResult}
              onCloseToLauncher={closeActiveExamToLauncher}
              onDeleteAttempt={deleteExamAttempt}
              onViewPastExam={viewPastExam}
              onStartDrill={startDrillForTopic}
              onOpenTopic={handleOpenTopic}
              onOpenEvidenceCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'sources')}
            />
          )}

          {state.activeTab === 'bucket' && (
            <MissedBucketView
              state={state}
              onStartDrill={startDrillForTopic}
              onDraftChange={setDrillDraftInput}
              onToggleHint={toggleDrillHint}
              onSubmitDrill={submitDrillAnswer}
              onAdvanceDrill={advanceDrillProblem}
              onExitDrill={exitDrill}
              onGoToExam={() => setActiveTab('exam')}
              onOpenCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'learn')}
            />
          )}

          {state.activeTab === 'sources' && (
            <SourcesView
              state={state}
              sources={allSources}
              pwa={pwa}
              onViewerSourceChange={setViewerSource}
              onViewerPageChange={setViewerPage}
              onViewerRotate={rotateViewer}
              onAddUploadedSource={addUploadedSource}
              onRemoveUploadedSource={removeUploadedSource}
              onResetProgress={resetProgress}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
