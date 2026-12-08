import React from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, FileText, Lightbulb, Play, Target } from 'lucide-react';
import type { MissedBucketEntry, StudyForgeState } from '../types';
import { DRILL_BANK, MONTHS_HEADER } from '../data/examEngine';
import { getTopicById, TOPIC_LESSONS } from '../data/topics';
import { ExplainWhyBox } from './ExplainWhyBox';

interface MissedBucketViewProps {
  state: StudyForgeState;
  onStartDrill: (topicId: string) => void;
  onDraftChange: (val: string) => void;
  onToggleHint: () => void;
  onSubmitDrill: () => void;
  onAdvanceDrill: () => void;
  onExitDrill: () => void;
  onGoToExam: () => void;
  onOpenCitation: (sourceId: string, pdfPage: number, label: string) => void;
}

const StreakDots: React.FC<{ streak: number; mastered: boolean }> = ({ streak, mastered }) => (
  <span className="streak-dots" aria-label={`${Math.min(streak, 3)} of 3 correct in a row`}>
    {[0, 1, 2].map((i) => (
      <span
        key={i}
        className={`streak-dot ${mastered ? 'mastered' : i < streak ? 'filled' : ''}`}
      />
    ))}
    <span className="mono subtle" style={{ fontSize: 12, marginLeft: 4 }}>
      {Math.min(streak, 3)}/3
    </span>
  </span>
);

export const MissedBucketView: React.FC<MissedBucketViewProps> = ({
  state,
  onStartDrill,
  onDraftChange,
  onToggleHint,
  onSubmitDrill,
  onAdvanceDrill,
  onExitDrill,
  onGoToExam,
  onOpenCitation,
}) => {
  const entries = Object.values(state.missedBucket);
  const weakEntries: MissedBucketEntry[] = entries
    .filter((e) => !e.mastered)
    .sort((a, b) => b.misses - a.misses || a.streak - b.streak || b.lastMissedAt - a.lastMissedAt);
  const masteredEntries: MissedBucketEntry[] = entries
    .filter((e) => e.mastered)
    .sort((a, b) => (b.lastPracticedAt ?? 0) - (a.lastPracticedAt ?? 0));

  // =========================================================
  // ACTIVE ONE-AT-A-TIME DRILL
  // =========================================================
  if (state.activeDrill) {
    const drill = state.activeDrill;
    const topic = getTopicById(drill.topicId);
    const entry = state.missedBucket[drill.topicId];
    const problems = DRILL_BANK[drill.topicId] ?? [];
    const problem = problems[drill.problemIndex % Math.max(1, problems.length)];

    if (!problem || !topic) {
      return (
        <div className="page-container">
          <p className="muted">No drill items found for this topic.</p>
          <button type="button" className="btn-secondary" onClick={onExitDrill}>
            Back to Missed Bucket
          </button>
        </div>
      );
    }

    const res = drill.lastResult;
    const streak = entry?.streak ?? 0;
    const mastered = Boolean(entry?.mastered);

    return (
      <div className="page-container" style={{ maxWidth: 760 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
          <button type="button" className="btn-ghost" onClick={onExitDrill}>
            <ArrowLeft size={15} />
            Back to Missed Bucket
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="subtle" style={{ fontSize: 13 }}>Mastery streak:</span>
            <StreakDots streak={streak} mastered={mastered} />
          </div>
        </div>

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
            <div>
              <p className="eyebrow">Missed Bucket Drill · {topic.labLabel}</p>
              <h1 style={{ fontSize: 22, fontWeight: 600 }}>{topic.title}</h1>
              {entry?.sourceNote && (
                <p className="subtle" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
                  {entry.sourceNote}
                </p>
              )}
            </div>
            <span className="label-tag mono">
              Problem {(drill.problemIndex % problems.length) + 1} of {problems.length}
            </span>
          </div>

          <p style={{ margin: '0 0 18px', fontSize: 15.5, color: 'var(--text)' }}>{problem.prompt}</p>

          {problem.climateTable && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <strong>{problem.climateTable.cityLabel}</strong>
                <span className="mono subtle">{problem.climateTable.coords}</span>
              </div>
              <div className="data-table-wrap">
                <table className="data-table mono">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {MONTHS_HEADER.map((m) => (
                        <th key={m}>{m}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ fontWeight: 600 }}>T (°C)</td>
                      {problem.climateTable.temps.map((t, idx) => (
                        <td key={idx}>{t.toFixed(1)}</td>
                      ))}
                    </tr>
                    <tr>
                      <td style={{ fontWeight: 600 }}>P (cm)</td>
                      {problem.climateTable.precip.map((p, idx) => (
                        <td key={idx}>{p.toFixed(1)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Answer input or options */}
          {problem.options ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
              <span className="field-label">{problem.inputLabel}</span>
              {problem.options.map((opt) => {
                const chosen = drill.draftInput === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(res)}
                    onClick={() => onDraftChange(opt)}
                    style={{
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${chosen ? 'var(--accent)' : 'var(--border-strong)'}`,
                      background: chosen ? 'var(--accent-soft)' : 'var(--surface-2)',
                      fontSize: 14,
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ marginBottom: 18 }}>
              <label className="field-label" htmlFor="drill-answer-input">
                {problem.inputLabel}
              </label>
              <input
                id="drill-answer-input"
                type="text"
                className="input"
                disabled={Boolean(res)}
                placeholder={problem.placeholder}
                value={drill.draftInput}
                onChange={(e) => onDraftChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !res && drill.draftInput.trim()) {
                    onSubmitDrill();
                  }
                }}
              />
            </div>
          )}

          {!res ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!drill.draftInput.trim()}
                  onClick={onSubmitDrill}
                >
                  Check answer
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={onToggleHint}
                  aria-expanded={Boolean(drill.hintRevealed)}
                >
                  <Lightbulb size={15} />
                  {drill.hintRevealed ? 'Hide hint' : 'Hint'}
                </button>
              </div>

              {drill.hintRevealed && (
                <div className="card-subtle" style={{ borderColor: 'var(--accent-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                    <span className="eyebrow" style={{ margin: 0, color: 'var(--accent-ink)' }}>Hint</span>
                    <button
                      type="button"
                      className="citation-btn"
                      onClick={() => onOpenCitation(problem.citation.sourceId, problem.citation.pdfPage, problem.citation.label)}
                    >
                      <FileText size={11} />
                      {problem.citation.label}
                    </button>
                  </div>
                  <div className="muted" style={{ fontSize: 13.5 }}>
                    {problem.hintNote ?? 'Check the formula, units, and exact threshold rule in the cited lab key page.'}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className={`notice ${res.correct ? 'ok' : 'err'}`}>
                {res.correct ? (
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                ) : (
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <strong>
                      {res.correct
                        ? res.assisted
                          ? `Correct (Assisted — solve next variation without hints for independent mastery · ${streak}/3)`
                          : mastered
                            ? 'Independent Correct — Topic Mastered (3 in a row)!'
                            : `Independent Correct (${streak}/3 in a row)`
                        : 'Incorrect — independent streak reset to 0/3'}
                    </strong>
                    {res.mistakeType && <span className="label-tag err">{res.mistakeType}</span>}
                  </div>
                  {res.exactMissedStep && <div style={{ marginBottom: 4 }}>{res.exactMissedStep}</div>}
                  {res.whyWrong && <div style={{ marginBottom: 4, opacity: 0.92 }}>{res.whyWrong}</div>}
                  <div>
                    <strong>Correct step:</strong> {res.correctStep}
                  </div>
                </div>
              </div>

              <div className="card-subtle">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  <span className="eyebrow" style={{ margin: 0 }}>Worked solution</span>
                  <button
                    type="button"
                    className="citation-btn"
                    onClick={() => onOpenCitation(problem.citation.sourceId, problem.citation.pdfPage, problem.citation.label)}
                  >
                    <FileText size={11} />
                    {problem.citation.label}
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  {res.workedSolution.map((s, idx) => (
                    <div key={idx}>{s}</div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                  {res.correct ? (
                    <button type="button" className="btn-primary" onClick={onAdvanceDrill}>
                      {mastered ? 'Finish — back to Missed Bucket' : 'Next drill question'}
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button type="button" className="btn-primary" onClick={onAdvanceDrill}>
                      Try this question again (must get right to move on)
                    </button>
                  )}
                </div>

                <ExplainWhyBox
                  key={`${problem.id}-${drill.problemIndex}`}
                  topicId={topic.id}
                  itemId={problem.id}
                  onOpenCitation={onOpenCitation}
                />
              </div>
            </div>
          )}
        </section>

        <p className="subtle" style={{ fontSize: 12.5, marginTop: 12 }}>
          Progress and streaks save automatically across page refreshes. Three correct answers in a row marks this topic mastered.
        </p>
      </div>
    );
  }

  // =========================================================
  // MISSED BUCKET LIST (Weakest topics first)
  // =========================================================
  const weakest = weakEntries[0];
  const weakestTopic = weakest ? getTopicById(weakest.topicId) : undefined;

  return (
    <div className="page-container">
      <section className="card" style={{ marginBottom: 24, borderColor: 'var(--border-strong)' }}>
        <p className="eyebrow">Missed Bucket · Weakest Topics First</p>
        <h1 className="page-title" style={{ marginBottom: 10 }}>
          {weakest && weakestTopic
            ? `${weakEntries.length} ${weakEntries.length === 1 ? 'topic' : 'topics'} to drill`
            : 'No unmastered misses yet'}
        </h1>
        <p className="muted" style={{ margin: '0 0 22px', maxWidth: '64ch' }}>
          {weakest && weakestTopic
            ? `Weakest right now: ${weakestTopic.title} (${weakest.misses} ${weakest.misses === 1 ? 'miss' : 'misses'}, ${weakest.streak}/3 streak). Drill one question at a time—3 correct in a row marks a topic mastered.`
            : 'Take a Practice Exam or try a Learn It quick check. Any topic you miss lands here automatically, ranked weakest first.'}
        </p>

        {weakest && weakestTopic ? (
          <button type="button" className="btn-primary" onClick={() => onStartDrill(weakestTopic.id)}>
            <Play size={15} />
            Start drill ({weakestTopic.shortTitle})
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onGoToExam}>
            <Target size={15} />
            Take a Practice Exam
          </button>
        )}
      </section>

      {weakEntries.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <h2 className="section-title" style={{ marginBottom: 12 }}>Needs work (ranked weakest first)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {weakEntries.map((entry, idx) => {
              const topic = getTopicById(entry.topicId);
              if (!topic) return null;
              return (
                <div
                  key={entry.topicId}
                  className="card-compact"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    borderColor: idx === 0 ? 'var(--accent-border)' : 'var(--border)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                      <strong style={{ fontSize: 15 }}>{topic.title}</strong>
                      <span className="label-tag err mono">
                        {entry.misses} {entry.misses === 1 ? 'miss' : 'misses'}
                      </span>
                      {entry.lastMistakeTypes.map((mt) => (
                        <span key={mt} className="label-tag">{mt}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                      <span className="subtle">{topic.labLabel}</span>
                      <StreakDots streak={entry.streak} mastered={false} />
                    </div>
                    {entry.sourceNote && (
                      <div className="muted" style={{ fontSize: 12.5, marginTop: 6, maxWidth: '68ch' }}>
                        {entry.sourceNote}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className={idx === 0 ? 'btn-primary' : 'btn-secondary'}
                    onClick={() => onStartDrill(entry.topicId)}
                  >
                    Start drill
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {masteredEntries.length > 0 && (
        <section style={{ marginBottom: 28 }}>
          <h2 className="section-title" style={{ marginBottom: 12 }}>Mastered (3 correct in a row)</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {masteredEntries.map((entry) => {
              const topic = getTopicById(entry.topicId);
              if (!topic) return null;
              return (
                <div
                  key={entry.topicId}
                  className="card-compact"
                  style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--ok)' }} />
                      <strong style={{ fontSize: 15 }}>{topic.title}</strong>
                      <span className="label-tag ok">Mastered</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                      <span className="subtle">Past misses: {entry.misses}</span>
                      <StreakDots streak={3} mastered={true} />
                    </div>
                  </div>
                  <button type="button" className="btn-ghost" onClick={() => onStartDrill(entry.topicId)}>
                    Drill again
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {weakEntries.length === 0 && masteredEntries.length === 0 && (
        <section className="card-compact">
          <p className="eyebrow" style={{ marginBottom: 10 }}>Or start a targeted drill manually</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TOPIC_LESSONS.map((t) => (
              <button key={t.id} type="button" className="btn-secondary" style={{ fontSize: 13 }} onClick={() => onStartDrill(t.id)}>
                {t.shortTitle}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
