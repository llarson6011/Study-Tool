import React, { useEffect, useState } from 'react';
import { Archive, ChevronDown, Download, Moon, Sun } from 'lucide-react';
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
import {
  CourseExamView,
  CourseFullReviewView,
  CourseMissedBucketView,
  CourseSourcesView,
} from './components/CourseWorkspaceViews';
import { getTopicById } from './data/topics';
import { ForgeLearnView } from './components/forge/ForgeLearnView';
import { StudyView } from './components/study/StudyView';
import { readForgeUi } from './design/compositions';
import { onSyncStatus, type SyncStatus } from './sync/cloudSync';

const THEME_STORAGE_KEY = 'study-forge-theme-v2';

const useSyncStatus = () => {
  const [s, set] = useState<SyncStatus>('off');
  useEffect(() => {
    const off = onSyncStatus(set);
    return () => {
      off();
    };
  }, []);
  return s;
};

export const App: React.FC = () => {
  const syncStatus = useSyncStatus();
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

  const [courseMenuOpen, setCourseMenuOpen] = useState(false);
  const [barHidden, setBarHidden] = useState(false);
  const [barOverPhoto, setBarOverPhoto] = useState(false);
  const [learnFocusMode, setLearnFocusMode] = useState(false);
  const [selectedCourseTopic, setSelectedCourseTopic] = useState<Record<'geog104-lec3' | 'geog178-exam2', string>>(() => {
    // Resume at the last lesson opened in each course (UI-only memory, separate key)
    const last = readForgeUi().lastTopic;
    const pick = (id: 'geog104-lec3' | 'geog178-exam2') => {
      const t = last[id];
      return t && ACTIVE_WORKSPACES[id].topics.some((x) => x.id === t) ? t : ACTIVE_WORKSPACES[id].topics[0].id;
    };
    return { 'geog104-lec3': pick('geog104-lec3'), 'geog178-exam2': pick('geog178-exam2') };
  });
  const [examInitialSubTab, setExamInitialSubTab] = useState<'exam' | 'diagnostic' | 'student-qs'>('exam');

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#ffffff' : '#0e0e0e');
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

  // Hide the bar while reading downward; show it again on any upward scroll.
  // Over a full-bleed photo (top of Learn) the bar turns transparent.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 160 && y > last + 4) setBarHidden(true);
      else if (y < last - 4 || y <= 160) setBarHidden(false);
      setBarOverPhoto(document.body.dataset.photoTop === '1' && y < window.innerHeight * 0.55);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [state.activeTab, mcState.activeWorkspaceId]);

  return (
    <div className={`app-layout forge ${isDistractionFree ? 'distraction-free' : ''} ${barHidden ? 'bar-hidden' : ''} ${barOverPhoto && !isDistractionFree ? 'over-photo' : ''}`}>
      {/* Forge bar: one slim contextual bar replaces the six-tab left rail (Dec 2026 redesign) */}
      {!isDistractionFree && (
        <header
          className="forge-bar no-print"
          aria-label="Study Forge navigation"
        >
          <div className="forge-bar-left">
            <button type="button" className="forge-brand" onClick={handleGoActiveHub} title="Study Forge home">
              <span className="forge-mark" aria-hidden="true">✦</span>
              <span className="forge-brand-name">Study Forge</span>
            </button>
            <div className="forge-course">
              <button
                type="button"
                className="forge-course-btn"
                aria-haspopup="menu"
                aria-expanded={courseMenuOpen}
                onClick={() => setCourseMenuOpen((o) => !o)}
              >
                <span className={`forge-dot ${isArchivedLab2 ? 'archived' : ''}`} aria-hidden="true" />
                {currentCourseLabel}
                <ChevronDown size={14} />
              </button>
              {courseMenuOpen && (
                <>
                  <div className="forge-backdrop" onClick={() => setCourseMenuOpen(false)} />
                  <div className="forge-menu" role="menu">
                    {([
                      ['geog104-lec3', 'GEOG 104 · Lecture Exam 3', 'Physical geography · Dec 15'],
                      ['geog178-exam2', 'GEOG 178 · Exam 2 makeup', 'Conservation of the environment'],
                      ['geog104-lab2', 'GEOG 104 · Lab Exam 2', 'Completed · archived'],
                    ] as [WorkspaceId, string, string][])
                      .filter(([id]) => id !== 'geog104-lab2' || isArchivedLab2 || mcState.labExam2Reactivated)
                      .map(([id, name, sub]) => (
                      <button
                        key={id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={activeWsId === id}
                        className={`forge-menu-item ${activeWsId === id ? 'on' : ''}`}
                        onClick={() => {
                          handleSidebarWorkspaceClick(id);
                          setCourseMenuOpen(false);
                        }}
                      >
                        <strong>{name}</strong>
                        <span>{sub}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <nav className="forge-nav" aria-label="Course sections">
            {([
              ['home', 'Study'],
              ['learn', 'Lessons'],
              ['exam', 'Practice exam'],
              ['bucket', 'Missed'],
              ['review', activeMeta?.supportsNoteSheet ? 'Review & notes' : 'Review'],
              ['sources', 'Sources'],
            ] as [NavTab, string][]).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                className={`forge-nav-link ${state.activeTab === tab ? 'on' : ''}`}
                aria-current={state.activeTab === tab ? 'page' : undefined}
                onClick={() => {
                  if (tab === 'exam') setExamInitialSubTab('exam');
                  setActiveTab(tab);
                }}
              >
                {label}
                {tab === 'bucket' && navMissedCount > 0 && <span className="forge-count">{navMissedCount}</span>}
              </button>
            ))}
          </nav>

          <div className="forge-bar-right">
            {syncStatus !== 'off' && (
              <span className={`forge-sync ${syncStatus}`} title="Progress is saved to your Claude account and shared between your computers">
                {syncStatus === 'synced' ? 'Synced' : syncStatus === 'saving' ? 'Saving…' : syncStatus === 'connecting' ? 'Connecting…' : 'Sync paused'}
              </span>
            )}
            {!pwa.isOnline && <span className="forge-offline">Offline</span>}
            {!pwa.isInstalled && pwa.canDirectInstall && (
              <button type="button" className="forge-icon-btn" onClick={() => void pwa.triggerInstall()} title="Install Study Forge">
                <Download size={16} />
              </button>
            )}
            <button
              type="button"
              className="forge-icon-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>
      )}

      {/* Main Column */}
      <div className="app-body">
        <div className={`main-area ${['exam', 'bucket', 'review', 'sources'].includes(state.activeTab) || isArchivedLab2 ? 'forge-page' : ''}`}>
          {/* ===================================================== */}
          {/* MULTI-COURSE ACTIVE HUB (DEFAULT HOME)                */}
          {/* ===================================================== */}
          {state.activeTab === 'home' && !isArchivedLab2 && (
            <StudyView
              mcState={mcState}
              onSetActiveWorkspace={setActiveWorkspace}
              onRecordAttempt={(wsId, topicId, outcome) => recordConceptAttempt(wsId, topicId, outcome)}
              onOpenLesson={(wsId, topicId) => handleSelectWorkspaceAndTab(wsId, 'learn', topicId)}
              onOpenTab={(wsId, tab) => handleSelectWorkspaceAndTab(wsId, tab)}
            />
          )}

          {/* ===================================================== */}
          {/* ACTIVE WORKSPACES: GEOG 104 LEC 3 & GEOG 178 EXAM 2   */}
          {/* ===================================================== */}
          {!isArchivedLab2 && activeMeta && activeProgress && state.activeTab === 'learn' && (
            <ForgeLearnView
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
