import React, { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import type { NavTab } from '../../types';
import type { ConceptMasteryLevel, MultiCourseState, WorkspaceId } from '../../types/courses';
import { ACTIVE_WORKSPACES, AdaptivePlanTask, buildAdaptiveDailyPlan } from '../../data/courseRegistry';
import { COURSE_COVER, TOPIC_PHOTO } from '../../design/imagery';
import { readForgeUi } from '../../design/compositions';

const SEC_NAME: Record<string, string> = {
  visual: 'Explore',
  how: 'Explanation',
  lecture: 'Lecture',
  check: 'Check',
  example: 'Example',
  myths: 'Pitfalls',
  practice: 'Practice',
};

/**
 * Forge home: the "Atlas" overview. One photograph, one sentence about what matters today,
 * today's real plan, then each course as a plate with its concepts. No invented numbers:
 * every count comes from buildAdaptiveDailyPlan / saved progress.
 */

interface Props {
  mcState: MultiCourseState;
  labExam2MissedCount: number;
  onSelectWorkspaceAndTab: (wsId: WorkspaceId, tab: NavTab, topicId?: string, openDiagnostic?: boolean) => void;
  onSetDailyBudget: (mins: number) => void;
  onSetExamDate: (wsId: 'geog104-lec3' | 'geog178-exam2', isoDate: string) => void;
  onToggleLabReactivate: () => void;
}

const KIND_LABEL: Record<AdaptivePlanTask['kind'], string> = {
  diagnostic: 'Diagnostic',
  'learn-new': 'Learn',
  'fix-weakness': 'Fix a gap',
  'spaced-review': 'Review',
  'exam-drill': 'Exam drill',
};

const DOT: Record<ConceptMasteryLevel, string> = {
  not_learned: '',
  recognized: 'warn',
  assisted: 'warn',
  understood: 'mid',
  independent_mastery: 'ok',
};

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export const ForgeHomeView: React.FC<Props> = ({
  mcState,
  labExam2MissedCount,
  onSelectWorkspaceAndTab,
  onSetDailyBudget,
  onSetExamDate,
  onToggleLabReactivate,
}) => {
  const plan = buildAdaptiveDailyPlan(mcState);
  const ui = readForgeUi();

  useEffect(() => {
    document.body.dataset.photoTop = '1';
    window.dispatchEvent(new Event('scroll'));
    return () => {
      document.body.dataset.photoTop = '0';
    };
  }, []);
  const rec = plan.recommendedNow;
  const leadWs: 'geog104-lec3' | 'geog178-exam2' = rec?.workspaceId ?? 'geog104-lec3';
  const cover = COURSE_COVER[leadWs];

  const launchTask = (task: AdaptivePlanTask) => {
    if (task.kind === 'diagnostic') onSelectWorkspaceAndTab(task.workspaceId, 'exam', undefined, true);
    else if (task.kind === 'fix-weakness' || task.kind === 'spaced-review') onSelectWorkspaceAndTab(task.workspaceId, 'bucket', task.topicId);
    else if (task.kind === 'exam-drill') onSelectWorkspaceAndTab(task.workspaceId, 'exam', task.topicId);
    else onSelectWorkspaceAndTab(task.workspaceId, 'learn', task.topicId);
  };

  const d104 = plan.daysUntilG104;
  const headline =
    d104 !== null && d104 >= 0
      ? d104 === 0
        ? 'Lecture Exam 3 is today.'
        : `Lecture Exam 3, ${d104 === 1 ? 'tomorrow' : `${d104} days out`}.`
      : 'Two exams, one plan.';

  return (
    <div className="fh">
      {/* ───────── Cover ───────── */}
      <section className="fh-cover">
        <img src={cover.src} alt={cover.alt} style={{ objectPosition: cover.focus }} />
        <div className="fh-scrim" />
        <div className="fh-cover-inner">
          <div className="fh-cover-text">
            <p className="fh-kicker">
              GEOG 104 · Dec 15
              {plan.daysUntilG178 !== null ? ` · GEOG 178 makeup in ${plural(plan.daysUntilG178, 'day')}` : ' · GEOG 178 makeup date not set'}
            </p>
            <h1 className="fh-title">{headline}</h1>
            {rec && (
              <>
                <p className="fh-lead">
                  Start with <strong>{rec.title}</strong>. {rec.reason}
                </p>
                <button type="button" className="fl-btn light" onClick={() => launchTask(rec)}>
                  Start · {rec.courseCode} · {rec.minutes} min <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>

          <div className="fh-today" aria-labelledby="fh-today-h">
            <div className="fh-today-head">
              <h2 id="fh-today-h">Today</h2>
              <span>
                {plan.todayMinutesAllocated} of {plan.dailyMinutes} min
              </span>
            </div>
            <ol>
              {plan.todayTasks.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => launchTask(t)}>
                    <span className="fh-task-k">
                      {KIND_LABEL[t.kind]} · {t.courseCode}
                    </span>
                    <span className="fh-task-t">{t.title}</span>
                    <span className="fh-task-m">{t.minutes} min</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="fh-budget" role="group" aria-label="Daily study budget">
              <span>Daily budget</span>
              {[60, 90, 120, 150].map((m) => (
                <button key={m} type="button" aria-pressed={mcState.dailyBudgetMinutes === m} onClick={() => onSetDailyBudget(m)}>
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
        <a className="fl-credit" href={cover.sourcePage} target="_blank" rel="noreferrer">
          {cover.caption} · {cover.credit}
        </a>
      </section>

      {plan.workloadWarning && <p className="fh-warn">{plan.workloadWarning}</p>}

      {/* ───────── Courses as plates ───────── */}
      <section className="fh-courses" aria-label="Your courses">
        {(['geog104-lec3', 'geog178-exam2'] as const).map((wsId) => {
          const meta = ACTIVE_WORKSPACES[wsId];
          const ws = mcState.workspaces[wsId];
          const r = plan.readinessByWorkspace[wsId];
          const c = COURSE_COVER[wsId];
          const lastId = ui.lastTopic[wsId];
          const last = lastId ? meta.topics.find((t) => t.id === lastId) : undefined;
          const lastSec = last ? ui.topics[last.id]?.sec : undefined;
          return (
            <article key={wsId} className="fh-course">
              <header className="fh-course-head">
                <div>
                  <p className="fh-course-code">
                    {meta.courseCode} · {meta.semester}
                  </p>
                  <h2 className="fh-course-title">{meta.examTitle}</h2>
                  <p className="fh-course-sub">{meta.subtitle}</p>
                </div>
                <label className="fh-date">
                  <span>Exam date</span>
                  <input type="date" value={ws.examDate} onChange={(e) => onSetExamDate(wsId, e.target.value)} />
                </label>
              </header>

              <p className="fh-readiness">
                {r.independentMastered} of {r.totalTopics} mastered on your own · {r.understoodOrBetter} understood or better
                {r.missedCount > 0 ? ` · ${plural(r.missedCount, 'open gap')}` : ''}
                {!r.diagnosticTaken ? ' · diagnostic not taken yet' : ''}
              </p>

              <ol className="fh-topics">
                {meta.topics.map((t, i) => {
                  const ph = TOPIC_PHOTO[t.id] ?? null;
                  const m = ws.concepts[t.id]?.mastery ?? 'not_learned';
                  return (
                    <li key={t.id}>
                      <button type="button" onClick={() => onSelectWorkspaceAndTab(wsId, 'learn', t.id)}>
                        <span className="fh-topic-img" style={{ backgroundImage: `url(${ph?.src ?? c.src})` }}>
                          {!ph && <span className="fh-topic-n">{i + 1}</span>}
                        </span>
                        <span className="fh-topic-t">{t.title}</span>
                        <span className="fh-topic-m">
                          <span className={`fh-dot ${DOT[m]}`} aria-hidden="true" />
                          {t.chapterLabel} · {t.estimatedMinutes} min
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="fh-course-actions">
                {last ? (
                  <button type="button" className="fl-btn" onClick={() => onSelectWorkspaceAndTab(wsId, 'learn', last.id)}>
                    Continue: {last.shortTitle}
                    {lastSec && lastSec !== 'open' ? ` · ${SEC_NAME[lastSec] ?? lastSec}` : ''} <ArrowRight size={15} />
                  </button>
                ) : (
                  <button type="button" className="fl-btn" onClick={() => onSelectWorkspaceAndTab(wsId, 'learn')}>
                    Start learning <ArrowRight size={15} />
                  </button>
                )}
                <button type="button" className="fl-link" onClick={() => onSelectWorkspaceAndTab(wsId, 'exam', undefined, !r.diagnosticTaken)}>
                  {r.diagnosticTaken ? 'Practice exam' : 'Take the diagnostic'}
                </button>
                <button type="button" className="fl-link" onClick={() => onSelectWorkspaceAndTab(wsId, 'review')}>
                  {meta.supportsNoteSheet ? 'Review & note sheet' : 'Full review'}
                </button>
                <button type="button" className="fl-link" onClick={() => onSelectWorkspaceAndTab(wsId, 'bucket')}>
                  Missed questions
                </button>
              </div>
            </article>
          );
        })}
      </section>

      <p className="fh-foot">
        About {Math.round((plan.remainingTotalMinutes / 60) * 10) / 10} hours of active study remain across both exams (about{' '}
        {plural(plan.daysNeededAtCurrentPace, 'day')} at {plan.dailyMinutes} min a day). Miss a day and the plan recalculates from your
        current mastery instead of piling up overdue tasks.
      </p>

      {/* ───────── Archive, quietly ───────── */}
      <section className="fh-archive" aria-label="Archived coursework">
        <p>
          <strong>Archived:</strong> GEOG 104 Lab Exam 2. All lab lessons, the Köppen walkthrough, practice forms and{' '}
          {plural(labExam2MissedCount, 'saved missed item')} are kept as they were.
        </p>
        <div>
          <button type="button" className="fl-link" onClick={() => onSelectWorkspaceAndTab('geog104-lab2', 'home')}>
            Open the archive
          </button>
          <button type="button" className="fl-link" onClick={onToggleLabReactivate}>
            {mcState.labExam2Reactivated ? 'Hide from course menu' : 'Keep in course menu'}
          </button>
        </div>
      </section>
    </div>
  );
};
