import React from 'react';
import {
  Archive,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Sparkles,
  Target,
  AlertTriangle,
} from 'lucide-react';
import type { NavTab } from '../types';
import type { MultiCourseState, WorkspaceId } from '../types/courses';
import { ACTIVE_WORKSPACES, AdaptivePlanTask, buildAdaptiveDailyPlan } from '../data/courseRegistry';

interface MultiCourseHomeViewProps {
  mcState: MultiCourseState;
  labExam2MissedCount: number;
  onSelectWorkspaceAndTab: (wsId: WorkspaceId, tab: NavTab, topicId?: string, openDiagnostic?: boolean) => void;
  onSetDailyBudget: (mins: number) => void;
  onSetExamDate: (wsId: 'geog104-lec3' | 'geog178-exam2', isoDate: string) => void;
  onToggleLabReactivate: () => void;
}

export const MultiCourseHomeView: React.FC<MultiCourseHomeViewProps> = ({
  mcState,
  labExam2MissedCount,
  onSelectWorkspaceAndTab,
  onSetDailyBudget,
  onSetExamDate,
  onToggleLabReactivate,
}) => {
  const plan = buildAdaptiveDailyPlan(mcState);
  const rec = plan.recommendedNow;

  const launchTask = (task: AdaptivePlanTask) => {
    if (task.kind === 'diagnostic') {
      onSelectWorkspaceAndTab(task.workspaceId, 'exam', undefined, true);
    } else if (task.kind === 'fix-weakness' || task.kind === 'spaced-review') {
      onSelectWorkspaceAndTab(task.workspaceId, 'bucket', task.topicId);
    } else if (task.kind === 'exam-drill') {
      onSelectWorkspaceAndTab(task.workspaceId, 'exam', task.topicId);
    } else {
      onSelectWorkspaceAndTab(task.workspaceId, 'learn', task.topicId);
    }
  };

  return (
    <div className="page-container">
      {/* Calm Editorial Header */}
      <header className="home-header home-header-row">
        <div>
          <p className="course-kicker">Active Exam Preparation · 7–10 Day Adaptive Plan</p>
          <h1 className="home-display-title">Study Forge</h1>
          <p className="home-subtitle">
            GEOG 104 Lecture Exam 3 ({plan.daysUntilG104 !== null ? `${plan.daysUntilG104} days · Dec 15` : 'Date unset'}) · GEOG 178 Exam 2 Makeup ({plan.daysUntilG178 !== null ? `${plan.daysUntilG178} days` : 'Set makeup date below'})
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onSelectWorkspaceAndTab('geog104-lec3', 'review')}
          >
            <FileText size={14} />
            GEOG 104 Review
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onSelectWorkspaceAndTab('geog178-exam2', 'review')}
          >
            <FileText size={14} />
            GEOG 178 Review &amp; Note Sheet
          </button>
        </div>
      </header>

      {/* Primary Action Bar: Clear Next Step Right Now */}
      {rec && (
        <section className="resume-bar" aria-label="Recommended next step">
          <div className="resume-bar-copy">
            <div className="resume-bar-kicker">
              Recommended right now · {rec.courseCode} · ~{rec.minutes} min
            </div>
            <div className="resume-bar-title">{rec.title}</div>
            <p className="resume-bar-reason">{rec.reason}</p>
          </div>

          <div className="resume-bar-actions">
            <button type="button" className="btn-primary" onClick={() => launchTask(rec)}>
              Start now
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}

      {/* Active Courses — 2 Photographic Course Cards (Preserving StudyForge visual language) */}
      <section aria-labelledby="active-courses-heading" style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginBottom: 14 }}>
          <h2 id="active-courses-heading" className="section-title" style={{ margin: 0 }}>
            Active exam workspaces
          </h2>
          <span className="subtle" style={{ fontSize: 13 }}>
            Isolated progress, diagnostics &amp; Missed Buckets per exam
          </span>
        </div>

        <div className="mc-active-grid">
          {(['geog104-lec3', 'geog178-exam2'] as const).map((wsId) => {
            const meta = ACTIVE_WORKSPACES[wsId];
            const ws = mcState.workspaces[wsId];
            const r = plan.readinessByWorkspace[wsId];
            const isSelected = mcState.activeWorkspaceId === wsId;

            return (
              <div
                key={wsId}
                className="card mc-course-card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  borderColor: isSelected ? 'var(--accent-border)' : 'var(--border)',
                }}
              >
                <button
                  type="button"
                  className="mc-photo-banner"
                  onClick={() => onSelectWorkspaceAndTab(wsId, 'learn')}
                >
                  <img src={meta.heroImage} alt={meta.heroImageAlt} />
                  <div className="mc-photo-overlay">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="mono" style={{ fontSize: 11.5, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        {meta.courseCode} · {meta.semester}
                      </span>
                      <span className="mono" style={{ fontSize: 11.5, opacity: 0.92 }}>
                        {ws.examDate ? `Exam: ${ws.examDate}` : 'Makeup date pending'}
                      </span>
                    </div>
                    <strong style={{ fontFamily: 'var(--font-serif)', fontSize: 23, fontWeight: 500, textAlign: 'left', lineHeight: 1.15 }}>
                      {meta.examTitle}
                    </strong>
                    <span style={{ fontSize: 12.8, opacity: 0.9, textAlign: 'left' }}>{meta.subtitle}</span>
                  </div>
                </button>

                <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {/* Honest Readiness Metrics (NO fabricated percentages!) */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', fontSize: 12.5 }}>
                    <span className="label-tag accent mono">
                      Independent Mastery: {r.independentMastered}/{r.totalTopics}
                    </span>
                    <span className="label-tag mono">
                      Understood+: {r.understoodOrBetter}/{r.totalTopics}
                    </span>
                    {r.missedCount > 0 && (
                      <span className="label-tag warn mono">
                        {r.missedCount} active gap{r.missedCount === 1 ? '' : 's'}
                      </span>
                    )}
                    {!r.diagnosticTaken && (
                      <span className="label-tag">Diagnostic pending</span>
                    )}
                  </div>

                  {/* Exam Date Setter */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
                    <Calendar size={13} style={{ color: 'var(--text-muted)' }} />
                    <label htmlFor={`date-${wsId}`} className="subtle">Target exam date:</label>
                    <input
                      id={`date-${wsId}`}
                      type="date"
                      className="input-field mono"
                      style={{ width: 152, padding: '4px 8px', fontSize: 12.2 }}
                      value={ws.examDate}
                      onChange={(e) => onSetExamDate(wsId, e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ padding: '7px 13px', fontSize: 13 }}
                      onClick={() => onSelectWorkspaceAndTab(wsId, 'learn')}
                    >
                      Learn It
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ padding: '7px 12px', fontSize: 13 }}
                      onClick={() => onSelectWorkspaceAndTab(wsId, 'exam', undefined, !r.diagnosticTaken)}
                    >
                      <Sparkles size={13} />
                      {r.diagnosticTaken ? 'Practice Exam' : 'Run Diagnostic'}
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ padding: '7px 10px', fontSize: 13 }}
                      onClick={() => onSelectWorkspaceAndTab(wsId, 'review')}
                    >
                      {meta.supportsNoteSheet ? 'Review & Note Sheet' : 'Full Review'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Adaptive Daily Study Plan (90 min/day default, adjustable, auto-redistributes missed days!) */}
      <section className="card" style={{ marginBottom: 32 }} aria-labelledby="daily-plan-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14, marginBottom: 14 }}>
          <div>
            <p className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 3 }}>
              Adaptive Daily Plan · Auto-Redistributes Missed Days
            </p>
            <h2 id="daily-plan-heading" className="section-title" style={{ margin: 0 }}>
              Today’s Study Session ({plan.todayMinutesAllocated} / {plan.dailyMinutes} min)
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Clock size={14} style={{ color: 'var(--text-muted)' }} />
            <span className="subtle" style={{ fontSize: 13 }}>Daily budget:</span>
            {[60, 90, 120, 150].map((m) => (
              <button
                key={m}
                type="button"
                className={`visual-pill ${mcState.dailyBudgetMinutes === m ? 'active' : ''}`}
                onClick={() => onSetDailyBudget(m)}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        {plan.workloadWarning && (
          <div className="notice warn" style={{ marginBottom: 14 }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span style={{ fontSize: 13.5 }}>{plan.workloadWarning}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {plan.todayTasks.map((task, idx) => (
            <div key={task.id} className="mc-plan-row">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: 1 }}>
                <span className="pub-step-num mono">{idx + 1}</span>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 14.5 }}>{task.title}</strong>
                    <span className="label-tag accent" style={{ fontSize: 11 }}>{task.courseCode}</span>
                    <span className="mono subtle" style={{ fontSize: 12 }}>~{task.minutes} min</span>
                  </div>
                  <div className="subtle" style={{ fontSize: 13, marginTop: 2 }}>{task.reason}</div>
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: 12.5, whiteSpace: 'nowrap' }}
                onClick={() => launchTask(task)}
              >
                Open →
              </button>
            </div>
          ))}
        </div>

        <p className="subtle" style={{ margin: '14px 0 0', fontSize: 12.5 }}>
          Estimated remaining active coverage across both exams: <span className="mono">~{Math.round(plan.remainingTotalMinutes / 60 * 10) / 10} hrs</span> (~{plan.daysNeededAtCurrentPace} days at {plan.dailyMinutes} min/day). If you miss a day, this queue automatically recalculates from your current mastery without piling up stale overdue tasks.
        </p>
      </section>

      {/* Completed & Archived Coursework (Excluded from daily study plan unless reactivated) */}
      <section className="after-grid" aria-labelledby="archived-heading">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Archive size={16} style={{ color: 'var(--text-muted)' }} />
          <h2 id="archived-heading" className="section-title" style={{ margin: 0 }}>
            Completed &amp; archived coursework
          </h2>
        </div>

        <div className="study-row">
          <div>
            <div className="study-row-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span>GEOG 104 · Lab Exam 2 (Labs 6–9 + Lab 5)</span>
              <span className="label-tag ok">
                <CheckCircle2 size={12} /> Completed &amp; Archived
              </span>
            </div>
            <div className="study-row-desc">
              All 10 lab lessons, interactive Köppen walkthrough, 12-class USDA triangle, graded Labs 6–8 corrections, Practice Exam Forms P/A/B, and {labExam2MissedCount} saved lab bucket items are preserved intact—excluded from active daily recommendations.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onSelectWorkspaceAndTab('geog104-lab2', 'home')}
            >
              Open archive
            </button>
            <button
              type="button"
              className="btn-ghost"
              style={{ fontSize: 12.5 }}
              onClick={onToggleLabReactivate}
            >
              {mcState.labExam2Reactivated ? 'Re-archive' : 'Pin to rail'}
            </button>
          </div>
        </div>

        <div className="study-row">
          <div>
            <div className="study-row-title">
              Future Courses Ready (GEOG 200 · GIS)
            </div>
            <div className="study-row-desc">
              StudyForge’s course registry isolates sources, visual labs, diagnostics, and Missed Buckets per exam—ready to expand to future semesters without disturbing completed coursework.
            </div>
          </div>
          <span className="label-tag">Extensible Architecture</span>
        </div>
      </section>
    </div>
  );
};
