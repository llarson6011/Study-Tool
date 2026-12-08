import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Download,
  FileText,
  FolderOpen,
  Home,
  Layers,
  Moon,
  PanelLeft,
  Sun,
  Target,
  Upload,
} from 'lucide-react';
import type { NavTab } from './types';
import type { WorkspaceId } from './types/courses';
import { useStudyState } from './hooks/useStudyState';
import { useMultiCourseState } from './hooks/useMultiCourseState';
import { usePwaInstall } from './hooks/usePwaInstall';
import { ACTIVE_WORKSPACES } from './data/courseRegistry';
import { HomeView } from './components/HomeView';
import { ExamReviewSheetView } from './components/ExamReviewSheetView';
import { LearnItView } from './components/LearnItView';
import { PracticeExamView } from './components/PracticeExamView';
import { MissedBucketView } from './components/MissedBucketView';
import { SourcesView } from './components/SourcesView';
import { MultiCourseHomeView } from './components/MultiCourseHomeView';
import {
  CourseExamView,
  CourseFullReviewView,
  CourseLearnView,
  CourseMissedBucketView,
  CourseSourcesView,
} from './components/CourseWorkspaceViews';
import { getTopicById } from './data/topics';

const THEME_STORAGE_KEY = 'study-forge-theme-v2';

export const App: React.FC = () => {
  // Preserved GEOG 104 Lab Exam 2 state (isolated localStorage key: study-forge-geog104-v2)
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

  // Multi-course active workspaces state (isolated localStorage key: study-forge-multicourse-v1)
  const {
    mcState,
    setActiveWorkspace,
    setDailyBudget,
    setExamDate,
    toggleLabExam2Reactivated,
    recordConceptAttempt,
    completeDiagnostic,
    saveWorkspaceExamAttempt,
    toggleNoteSheetPin,
    resetWorkspaceProgress,
  } = useMultiCourseState();

  const pwa = usePwaInstall();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [learnFocusMode, setLearnFocusMode] = useState(false);
  const [selectedCourseTopic, setSelectedCourseTopic] = useState<Record<'geog104-lec3' | 'geog178-exam2', string>>({
    'geog104-lec3': ACTIVE_WORKSPACES['geog104-lec3'].topics[0].id,
    'geog178-exam2': ACTIVE_WORKSPACES['geog178-exam2'].topics[0].id,
  });
  const [examInitialSubTab, setExamInitialSubTab] = useState<'exam' | 'diagnostic' | 'student-qs'>('exam');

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
  }, [state.activeTab, mcState.activeWorkspaceId]);

  useEffect(() => {
    if (!learnFocusMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLearnFocusMode(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [learnFocusMode]);

  const activeWsId = mcState.activeWorkspaceId;
  const isArchivedLab2 = activeWsId === 'geog104-lab2';
  const activeMeta = !isArchivedLab2 ? ACTIVE_WORKSPACES[activeWsId] : null;
  const activeProgress = !isArchivedLab2 ? mcState.workspaces[activeWsId] : null;

  const labExam2UnmasteredCount = Object.values(state.missedBucket).filter((b) => !b.mastered).length;
  const activeCourseGapCount = activeMeta && activeProgress
    ? activeMeta.topics.filter((t) => {
        const p = activeProgress.concepts[t.id];
        return p && p.misses > 0 && p.mastery !== 'independent_mastery';
      }).length
    : 0;
  const navMissedCount = isArchivedLab2 ? labExam2UnmasteredCount : activeCourseGapCount;

  // Auto-compact sidebar on Learn It so the publication & PDF drawer get maximum room
  const isCompactSidebar = sidebarCollapsed || state.activeTab === 'learn';

  const handleOpenLab2Topic = (topicId: string) => {
    selectTopic(topicId);
    const t = getTopicById(topicId);
    if (t?.citations[0]) {
      openCitation(t.citations[0].sourceId, t.citations[0].pdfPage, t.citations[0].label, 'learn');
    } else {
      setActiveTab('learn');
    }
  };

  const handleSelectWorkspaceAndTab = (
    wsId: WorkspaceId,
    tab: NavTab,
    topicId?: string,
    openDiagnostic?: boolean,
  ) => {
    setActiveWorkspace(wsId);
    if (wsId !== 'geog104-lab2' && topicId) {
      setSelectedCourseTopic((prev) => ({ ...prev, [wsId]: topicId }));
    }
    setExamInitialSubTab(openDiagnostic ? 'diagnostic' : 'exam');
    setActiveTab(tab);
  };

  const handleSidebarWorkspaceClick = (wsId: WorkspaceId) => {
    setActiveWorkspace(wsId);
    if (wsId === 'geog104-lab2') {
      setActiveTab('home');
    } else if (state.activeTab === 'home') {
      setActiveTab('learn');
    }
  };

  const handleGoActiveHub = () => {
    if (isArchivedLab2) {
      setActiveWorkspace('geog104-lec3');
    }
    setActiveTab('home');
  };

  const toggleTheme = () => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'));

  const isDistractionFree = state.activeTab === 'learn' && learnFocusMode;

  const currentCourseLabel = isArchivedLab2
    ? 'GEOG 104 · Lab 2 (Archive)'
    : activeMeta
      ? `${activeMeta.courseCode} · ${activeMeta.id === 'geog104-lec3' ? 'Lec 3' : 'Exam 2'}`
      : 'Study Forge';

  const topbarBreadcrumb = state.activeTab === 'home' && !isArchivedLab2
    ? 'Study Forge / Active Exams (GEOG 104 · GEOG 178)'
    : isArchivedLab2
      ? 'GEOG 104 / Lab Exam 2 (Archived)'
      : `${activeMeta!.courseCode} / ${activeMeta!.examTitle}`;

  const topbarSourcesCount = isArchivedLab2 ? allSources.length : activeMeta!.sources.length;

  return (
    <div className={`app-layout ${isDistractionFree ? 'distraction-free' : ''}`}>
      {/* Desktop Left Rail */}
      {!isDistractionFree && (
        <aside className={`sidebar ${isCompactSidebar ? 'compact' : ''}`} aria-label="Study Forge navigation">
          <div className="sidebar-header">
            <button
              type="button"
              className="brand-btn"
              onClick={handleGoActiveHub}
              aria-label="Study Forge Active Exams Home"
              title="Study Forge — All Active Exams"
            >
              <span className="brand-monogram" aria-hidden="true">✦</span>
              {!isCompactSidebar && (
                <span className="brand-meta">
                  <span className="brand-name">Study Forge</span>
                  <span className="brand-sub">{currentCourseLabel}</span>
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
            {/* Workspace Switcher */}
            {!isCompactSidebar && <div className="sidebar-section-label">Active Exams</div>}
            <div className="sidebar-ws-switcher" role="group" aria-label="Switch course workspace">
              <button
                type="button"
                className={`sidebar-ws-btn ${activeWsId === 'geog104-lec3' ? 'active' : ''}`}
                onClick={() => handleSidebarWorkspaceClick('geog104-lec3')}
                title="GEOG 104 — Lecture Exam 3 (Dec 15)"
              >
                <span className="mono ws-code">104</span>
                {!isCompactSidebar && (
                  <span className="ws-text">
                    <strong>GEOG 104</strong>
                    <span>Lec Exam 3 · Dec 15</span>
                  </span>
                )}
              </button>

              <button
                type="button"
                className={`sidebar-ws-btn ${activeWsId === 'geog178-exam2' ? 'active' : ''}`}
                onClick={() => handleSidebarWorkspaceClick('geog178-exam2')}
                title="GEOG 178 — Exam 2 Makeup"
              >
                <span className="mono ws-code">178</span>
                {!isCompactSidebar && (
                  <span className="ws-text">
                    <strong>GEOG 178</strong>
                    <span>Exam 2 Makeup</span>
                  </span>
                )}
              </button>

              {(isArchivedLab2 || mcState.labExam2Reactivated) && (
                <button
                  type="button"
                  className={`sidebar-ws-btn archived ${isArchivedLab2 ? 'active' : ''}`}
                  onClick={() => handleSidebarWorkspaceClick('geog104-lab2')}
                  title="GEOG 104 — Lab Exam 2 (Completed & Archived)"
                >
                  <Archive size={13} />
                  {!isCompactSidebar && (
                    <span className="ws-text">
                      <strong>GEOG 104 Lab 2</strong>
                      <span>Completed Archive</span>
                    </span>
                  )}
                </button>
              )}
            </div>

            {!isCompactSidebar && (
              <div className="sidebar-section-label" style={{ marginTop: 14 }}>
                {isArchivedLab2 ? 'Lab 2 Archive' : activeMeta!.courseCode}
              </div>
            )}

            <button
              type="button"
              className={`sidebar-link ${state.activeTab === 'home' ? 'active' : ''}`}
              onClick={handleGoActiveHub}
              title="All Active Exams & Daily Plan"
            >
              <span className="sidebar-link-main">
                <Home size={16} />
                {!isCompactSidebar && <span>Study Home</span>}
              </span>
            </button>

            <button
              type="button"
              className={`sidebar-link ${state.activeTab === 'review' ? 'active' : ''}`}
              onClick={() => setActiveTab('review')}
              title={activeMeta?.supportsNoteSheet ? 'Full Review & 8.5×11" Note Sheet' : 'Full Exam Review'}
            >
              <span className="sidebar-link-main">
                <FileText size={16} />
                {!isCompactSidebar && (
                  <span>{activeMeta?.supportsNoteSheet ? 'Review & Notes' : 'Full Review'}</span>
                )}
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
              onClick={() => {
                setExamInitialSubTab('exam');
                setActiveTab('exam');
              }}
              title="Practice Exam & Diagnostic"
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
              title="Missed Bucket & Mastery"
            >
              <span className="sidebar-link-main">
                <Target size={16} />
                {!isCompactSidebar && <span>Missed Bucket</span>}
              </span>
              {navMissedCount > 0 && <span className="nav-count">{navMissedCount}</span>}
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
            <button type="button" className="brand-btn" onClick={handleGoActiveHub} aria-label="Study Forge Home">
              <span className="brand-monogram" style={{ width: 26, height: 26, fontSize: 13 }}>✦</span>
              <span className="brand-name" style={{ fontSize: 16 }}>Study Forge</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <select
                aria-label="Switch active exam workspace"
                className="input-field mono"
                style={{ padding: '4px 8px', fontSize: 11.5, width: 'auto' }}
                value={activeWsId}
                onChange={(e) => handleSidebarWorkspaceClick(e.target.value as WorkspaceId)}
              >
                <option value="geog104-lec3">GEOG 104 · Lec 3</option>
                <option value="geog178-exam2">GEOG 178 · Exam 2</option>
                <option value="geog104-lab2">GEOG 104 · Lab 2 (Archive)</option>
              </select>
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
              <span>Practice</span>
            </button>

            <button
              type="button"
              className={`mobile-nav-btn ${state.activeTab === 'bucket' ? 'active' : ''}`}
              onClick={() => setActiveTab('bucket')}
            >
              <Target size={15} />
              <span>Bucket</span>
              {navMissedCount > 0 && <span className="nav-count">{navMissedCount}</span>}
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
          <header className="course-topbar no-print">
            <div className="course-topbar-left">
              {(state.activeTab !== 'home' || isArchivedLab2) && (
                <button type="button" className="pill-btn" onClick={handleGoActiveHub}>
                  <ArrowLeft size={13} />
                  {isArchivedLab2 ? 'Active Exams Home' : 'Study Home'}
                </button>
              )}
              <span className="course-title-crumb">{topbarBreadcrumb}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {!pwa.isOnline && <span className="label-tag warn">Offline mode</span>}
              {!isArchivedLab2 && state.activeTab !== 'home' && (
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() =>
                    setActiveWorkspace(activeWsId === 'geog104-lec3' ? 'geog178-exam2' : 'geog104-lec3')
                  }
                >
                  <Layers size={13} />
                  Switch to {activeWsId === 'geog104-lec3' ? 'GEOG 178' : 'GEOG 104'}
                </button>
              )}
              {state.activeTab !== 'review' && (
                <button type="button" className="pill-btn" onClick={() => setActiveTab('review')}>
                  <FileText size={13} />
                  {activeMeta?.supportsNoteSheet ? 'Review & Note Sheet' : 'Full Exam Review'}
                </button>
              )}
              <button type="button" className="pill-btn" onClick={() => setActiveTab('sources')}>
                <Upload size={13} />
                Sources ({topbarSourcesCount})
              </button>
            </div>
          </header>
        )}

        <div className="main-area">
          {/* ===================================================== */}
          {/* MULTI-COURSE ACTIVE HUB (DEFAULT HOME)                */}
          {/* ===================================================== */}
          {state.activeTab === 'home' && !isArchivedLab2 && (
            <MultiCourseHomeView
              mcState={mcState}
              labExam2MissedCount={labExam2UnmasteredCount}
              onSelectWorkspaceAndTab={handleSelectWorkspaceAndTab}
              onSetDailyBudget={setDailyBudget}
              onSetExamDate={setExamDate}
              onToggleLabReactivate={toggleLabExam2Reactivated}
            />
          )}

          {/* ===================================================== */}
          {/* ACTIVE WORKSPACES: GEOG 104 LEC 3 & GEOG 178 EXAM 2   */}
          {/* ===================================================== */}
          {!isArchivedLab2 && activeMeta && activeProgress && state.activeTab === 'learn' && (
            <CourseLearnView
              meta={activeMeta}
              progress={activeProgress}
              selectedTopicId={selectedCourseTopic[activeMeta.id]}
              depth={state.explanationDepth}
              focusMode={learnFocusMode}
              onToggleFocusMode={() => setLearnFocusMode((f) => !f)}
              onSelectTopic={(tid) =>
                setSelectedCourseTopic((prev) => ({ ...prev, [activeMeta.id]: tid }))
              }
              onSetDepth={setDepth}
              onRecordAttempt={(topicId, outcome) =>
                recordConceptAttempt(activeMeta.id, topicId, outcome)
              }
              onOpenExam={() => {
                setExamInitialSubTab('exam');
                setActiveTab('exam');
              }}
            />
          )}

          {!isArchivedLab2 && activeMeta && activeProgress && state.activeTab === 'exam' && (
            <CourseExamView
              meta={activeMeta}
              progress={activeProgress}
              initialSubTab={examInitialSubTab}
              onCompleteDiagnostic={(results) => completeDiagnostic(activeMeta.id, results)}
              onSaveAttempt={(attempt) => saveWorkspaceExamAttempt(activeMeta.id, attempt)}
              onRecordConcept={(topicId, outcome) =>
                recordConceptAttempt(activeMeta.id, topicId, outcome)
              }
              onOpenTopic={(tid) => {
                setSelectedCourseTopic((prev) => ({ ...prev, [activeMeta.id]: tid }));
                setActiveTab('learn');
              }}
            />
          )}

          {!isArchivedLab2 && activeMeta && activeProgress && state.activeTab === 'review' && (
            <CourseFullReviewView
              meta={activeMeta}
              progress={activeProgress}
              onOpenTopic={(tid) => {
                setSelectedCourseTopic((prev) => ({ ...prev, [activeMeta.id]: tid }));
                setActiveTab('learn');
              }}
              onTogglePin={(tid) => toggleNoteSheetPin(activeMeta.id, tid)}
            />
          )}

          {!isArchivedLab2 && activeMeta && activeProgress && state.activeTab === 'bucket' && (
            <CourseMissedBucketView
              meta={activeMeta}
              progress={activeProgress}
              onOpenTopic={(tid) => {
                setSelectedCourseTopic((prev) => ({ ...prev, [activeMeta.id]: tid }));
                setActiveTab('learn');
              }}
              onOpenExam={() => {
                setExamInitialSubTab('exam');
                setActiveTab('exam');
              }}
            />
          )}

          {!isArchivedLab2 && activeMeta && state.activeTab === 'sources' && (
            <CourseSourcesView
              meta={activeMeta}
              onResetWorkspace={() => resetWorkspaceProgress(activeMeta.id)}
            />
          )}

          {/* ===================================================== */}
          {/* PRESERVED ARCHIVE: GEOG 104 LAB EXAM 2 (100% INTACT)  */}
          {/* ===================================================== */}
          {isArchivedLab2 && state.activeTab === 'home' && (
            <>
              <div className="page-container" style={{ paddingBottom: 0 }}>
                <div className="notice ok" style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Archive size={16} />
                    <span style={{ fontSize: 13.5 }}>
                      <strong>Completed &amp; Archived Coursework:</strong> GEOG 104 Lab Exam 2 is preserved intact for reference and excluded from your active daily exam plan.
                    </span>
                  </div>
                  <button type="button" className="btn-secondary" style={{ padding: '5px 11px', fontSize: 12.5 }} onClick={handleGoActiveHub}>
                    Return to Active Exams
                  </button>
                </div>
              </div>
              <HomeView
                state={state}
                sources={allSources}
                onNavigate={setActiveTab}
                onStartTopic={handleOpenLab2Topic}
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
            </>
          )}

          {isArchivedLab2 && state.activeTab === 'review' && (
            <ExamReviewSheetView
              state={state}
              onOpenTopic={handleOpenLab2Topic}
              onStartDrill={startDrillForTopic}
              onStartExam={(variant, mode) => {
                startPracticeExam(variant, mode);
                setActiveTab('exam');
              }}
              onOpenCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'sources')}
            />
          )}

          {isArchivedLab2 && state.activeTab === 'learn' && (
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

          {isArchivedLab2 && state.activeTab === 'exam' && (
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
              onOpenTopic={handleOpenLab2Topic}
              onOpenEvidenceCitation={(sourceId, pdfPage, label) => openCitation(sourceId, pdfPage, label, 'sources')}
            />
          )}

          {isArchivedLab2 && state.activeTab === 'bucket' && (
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

          {isArchivedLab2 && state.activeTab === 'sources' && (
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
