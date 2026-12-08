import React from 'react';
import { ArrowRight, FileText, Play } from 'lucide-react';
import type { NavTab, SourceDocument, StudyForgeState } from '../types';
import { MISSING_MATERIALS } from '../data/sources';
import { getTopicById, TOPIC_LESSONS } from '../data/topics';

interface HomeViewProps {
  state: StudyForgeState;
  sources: SourceDocument[];
  onNavigate: (tab: NavTab) => void;
  onStartTopic: (topicId: string) => void;
  onStartDrill: (topicId: string) => void;
  onResumeExam: () => void;
  onReviewLatestExam: () => void;
  onOpenSourcePage: (sourceId: string, pdfPage: number, label: string) => void;
}

const LAB_TILES = [
  {
    lab: 'Lab 6',
    gradeTag: 'Graded · 72%',
    title: 'Climate & Biomes',
    image: '/images/lab6-climate-biomes.jpg',
    imageAlt: 'Boreal conifer forest rising toward alpine peaks representing climate and biome controls',
    topicIds: ['koppen-classification', 'climate-biomes'],
    firstTopicId: 'koppen-classification',
    subtitle: 'Köppen flowchart, letter case & atmospheric controls',
  },
  {
    lab: 'Lab 7',
    gradeTag: 'Graded · 87%',
    title: 'Soil Morphology',
    image: '/images/lab7-soil-morphology.jpg',
    imageAlt: 'Exposed soil profile showing O, A, E, and B horizons',
    topicIds: ['soil-horizons-color', 'soil-texture-consistence'],
    firstTopicId: 'soil-texture-consistence',
    subtitle: 'Munsell color, textural triangle & plasticity',
  },
  {
    lab: 'Lab 8',
    gradeTag: 'Graded · 86%',
    title: 'Aerial Photos & Strata',
    image: '/images/lab8-aerial-geomorphology.jpg',
    imageAlt: 'Aerial canyon walls showing rock strata and directional shadows',
    topicIds: ['aerial-photo-interpretation', 'geologic-time-hazards'],
    firstTopicId: 'aerial-photo-interpretation',
    subtitle: '7 properties, shadows, RF scale & superposition',
  },
  {
    lab: 'Lab 9 + 5',
    gradeTag: 'Key ready · Lab 9 pending',
    title: 'Fluvial, Floods & Slope',
    image: '/images/lab9-fluvial.jpg',
    imageAlt: 'Meandering river with sandy point bars, cutbanks, and oxbow lake',
    topicIds: ['stream-discharge', 'fluvial-landforms', 'flood-frequency', 'slope-gradient-knickpoints'],
    firstTopicId: 'stream-discharge',
    subtitle: 'Q = wdv, river landforms, flood curves, slope %/° & knickpoints',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  sources,
  onNavigate,
  onStartTopic,
  onStartDrill,
  onResumeExam,
  onReviewLatestExam,
}) => {
  const unmastered = Object.values(state.missedBucket)
    .filter((b) => !b.mastered)
    .sort((a, b) => b.misses - a.misses || a.streak - b.streak);
  const weakest = unmastered[0];
  const weakestTopic = weakest ? getTopicById(weakest.topicId) : undefined;
  const latestExam = state.examHistory[0];
  const hasUnfinishedExam = state.activeExam?.status === 'in_progress';
  const hasUnfinishedDrill = Boolean(state.activeDrill);
  const justSubmittedExam = state.activeExam?.status === 'submitted';

  const checkedCount = Object.values(state.completedQuickChecks).filter(Boolean).length;
  const totalPages = sources.reduce((sum, s) => sum + s.totalPages, 0);

  // Adaptive recommendation answering "What should I study next?"
  let kicker = 'Continue studying · Lab Exam 2';
  let cardHeading = 'Start with Soil Texture & Consistence';
  let reason =
    'All 15 course PDFs (including your Graded Labs 6–8, Official Syllabus, Labs 5–9 Keys, Practice Exam, Formula Sheet, and Nov lectures) are ready.';
  let primaryLabel = 'Start studying';
  let primaryAction = () => onStartTopic('soil-texture-consistence');
  let secondaryAction: { label: string; onClick: () => void } | null = {
    label: 'Practice exam',
    onClick: () => onNavigate('exam'),
  };

  if (hasUnfinishedExam && state.activeExam) {
    const minsLeft = Math.ceil(state.activeExam.remainingSeconds / 60);
    kicker = 'Unfinished practice exam';
    cardHeading = `Resume ${state.activeExam.title}`;
    reason = `Saved on Question ${state.activeExam.currentQuestionIndex + 1} with ~${minsLeft} min remaining.`;
    primaryLabel = 'Resume exam';
    primaryAction = onResumeExam;
    secondaryAction = null;
  } else if (hasUnfinishedDrill && state.activeDrill) {
    const drillTopic = getTopicById(state.activeDrill.topicId);
    const entry = state.missedBucket[state.activeDrill.topicId];
    kicker = 'Unfinished drill session';
    cardHeading = drillTopic?.title ?? 'Resume Missed Bucket drill';
    reason = `Saved progress: ${entry?.streak ?? 0}/3 correct in a row toward mastery.`;
    primaryLabel = 'Resume drill';
    primaryAction = () => onNavigate('bucket');
    secondaryAction = null;
  } else if (justSubmittedExam && state.activeExam?.graded) {
    const g = state.activeExam.graded;
    const examWeakTopic = g.weakestTopicId ? getTopicById(g.weakestTopicId) : weakestTopic;
    kicker = 'Submitted practice exam';
    if (examWeakTopic && g.totalEarned < g.totalPossible) {
      cardHeading = `Drill ${examWeakTopic.shortTitle}`;
      reason = `Estimated score: ${g.totalEarned}/${g.totalPossible}. ${examWeakTopic.title} lost the most points.`;
      primaryLabel = 'Start drill';
      primaryAction = () => onStartDrill(examWeakTopic.id);
      secondaryAction = { label: 'Review exam', onClick: onReviewLatestExam };
    } else {
      cardHeading = 'Review your submitted exam';
      reason = `Estimated score: ${g.totalEarned}/${g.totalPossible}. Inspect worked solutions or try Form B.`;
      primaryLabel = 'Open review';
      primaryAction = onReviewLatestExam;
      secondaryAction = null;
    }
  } else if (weakest && weakestTopic) {
    kicker = `Recommended next · ${weakestTopic.labLabel}`;
    cardHeading = weakestTopic.title;
    reason = weakest.sourceNote
      ? `${weakest.sourceNote} (${weakest.streak}/3 streak).`
      : `Weakest topic right now: ${weakest.misses} ${weakest.misses === 1 ? 'miss' : 'misses'} (${weakest.streak}/3 streak).`;
    primaryLabel = 'Start drill';
    primaryAction = () => onStartDrill(weakestTopic.id);
    secondaryAction = { label: 'Open lesson', onClick: () => onStartTopic(weakestTopic.id) };
  } else if (checkedCount > 0 && checkedCount < TOPIC_LESSONS.length) {
    const nextTopic = TOPIC_LESSONS.find((t) => !state.completedQuickChecks[t.id]) ?? TOPIC_LESSONS[0];
    kicker = `Continue learning · ${nextTopic.labLabel}`;
    cardHeading = nextTopic.title;
    reason = `Passed ${checkedCount} of ${TOPIC_LESSONS.length} topic checks. Cover this topic next, then test yourself timed.`;
    primaryLabel = 'Resume lesson';
    primaryAction = () => onStartTopic(nextTopic.id);
    secondaryAction = { label: 'Practice exam', onClick: () => onNavigate('exam') };
  } else if (checkedCount === TOPIC_LESSONS.length && state.examHistory.length === 0) {
    kicker = 'Ready for timed check';
    cardHeading = 'Take Lab Exam 2 Practice (Form A)';
    reason = `All ${TOPIC_LESSONS.length} topic checks are passed. Run a 50-minute exam with hints locked until submit.`;
    primaryLabel = 'Open practice exam';
    primaryAction = () => onNavigate('exam');
    secondaryAction = null;
  }

  return (
    <div className="page-container">
      {/* Calm Editorial Header modeled directly on Study-Forge-Course-Home */}
      <header className="home-header home-header-row">
        <div>
          <p className="course-kicker">GEOG 104 · Labs 6–9</p>
          <h1 className="home-display-title">Physical Geography</h1>
          <p className="home-subtitle">
            Lab Exam 2 · Week of Dec 7 · Phillips 283 · 10% of course grade (≥85% = A)
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => onNavigate('review')}
          title="Open every chart, formula, Practice Sheet key, and trap on one page"
          style={{ alignSelf: 'flex-end' }}
        >
          <FileText size={15} />
          Review entire exam
        </button>
      </header>

      {/* Single Primary Action Bar ("What should I study next?") */}
      <section className="resume-bar" aria-label="Recommended next step">
        <div className="resume-bar-copy">
          <div className="resume-bar-kicker">{kicker}</div>
          <div className="resume-bar-title">{cardHeading}</div>
          <p className="resume-bar-reason">{reason}</p>
        </div>

        <div className="resume-bar-actions">
          {secondaryAction && (
            <button type="button" className="btn-secondary" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </button>
          )}
          <button type="button" className="btn-primary" onClick={primaryAction}>
            {hasUnfinishedExam || hasUnfinishedDrill ? <Play size={15} /> : <ArrowRight size={15} />}
            {primaryLabel}
          </button>
        </div>
      </section>

      {/* Edge-to-Edge Editorial Photo Bento Grid ("Explore the labs") */}
      <section aria-labelledby="explore-labs-heading">
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <h2 id="explore-labs-heading" className="section-title">Explore the labs</h2>
          <button type="button" className="btn-ghost" onClick={() => onNavigate('learn')}>
            All {TOPIC_LESSONS.length} lessons →
          </button>
        </div>

        <div className="bento-labs-grid">
          {LAB_TILES.map((tile) => {
            const doneCount = tile.topicIds.filter((id) => state.completedQuickChecks[id]).length;
            const missCount = tile.topicIds.reduce((sum, id) => {
              const entry = state.missedBucket[id];
              return sum + (entry && !entry.mastered ? entry.misses : 0);
            }, 0);

            const statusLine =
              missCount > 0
                ? `${missCount} miss${missCount === 1 ? '' : 'es'} to drill · ${tile.subtitle}`
                : doneCount > 0
                  ? `${doneCount}/${tile.topicIds.length} checks passed · ${tile.subtitle}`
                  : tile.subtitle;

            return (
              <button
                key={tile.lab}
                type="button"
                className="lab-tile"
                onClick={() => onStartTopic(tile.firstTopicId)}
              >
                <img src={tile.image} alt={tile.imageAlt} />
                <div className="lab-tile-eyebrow">
                  <span>{tile.lab}</span>
                  <span className="mono" style={{ fontSize: 11, opacity: 0.9 }}>{tile.gradeTag}</span>
                </div>
                <strong className="lab-tile-title">{tile.title}</strong>
                <span className="lab-tile-meta">{statusLine}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean Open Divider Rows ("Review & practice") — Zero Box Clutter */}
      <section className="after-grid" aria-labelledby="review-practice-heading">
        <h2 id="review-practice-heading" className="section-title" style={{ marginBottom: 12 }}>
          Review &amp; practice
        </h2>

        <div className="study-row">
          <div>
            <div className="study-row-title">
              Full Lab Exam 2 Review Sheet · All 10 Charts, Keys &amp; Formulas
            </div>
            <div className="study-row-desc">
              One-click review of every formula, official Practice Sheet key (Q1–Q12), interactive chart, and Graded Labs 6–8 trap—with Quiz Mode &amp; Print/PDF.
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => onNavigate('review')}
          >
            Open full review
          </button>
        </div>

        <div className="study-row">
          <div>
            <div className="study-row-title">
              Missed Bucket {unmastered.length > 0 ? `· ${unmastered.length} topics ranked weakest first` : '· All clear'}
            </div>
            <div className="study-row-desc">
              {weakest && weakestTopic
                ? `Weakest right now: ${weakestTopic.title} (${weakest.misses} misses, ${weakest.streak}/3 streak). Drill one question at a time with optional hints.`
                : 'Every missed topic mastered (3 correct in a row). Start a Practice Exam or review any lab.'}
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => (weakest ? onStartDrill(weakest.topicId) : onNavigate('bucket'))}
          >
            {weakest ? 'Start drill' : 'Open bucket'}
          </button>
        </div>

        <div className="study-row">
          <div>
            <div className="study-row-title">
              Timed Practice Exam &amp; What to Study
            </div>
            <div className="study-row-desc">
              {latestExam?.graded
                ? `Last estimated score: ${latestExam.graded.totalEarned}/${latestExam.graded.totalPossible} (${Math.round((latestExam.graded.totalEarned / latestExam.graded.totalPossible) * 100)}%). Hints & worked solutions unlock only after submit.`
                : '50-minute Form A & B practice exams with typed work or photo upload—hints and solutions stay hidden until you submit.'}
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => (latestExam ? onReviewLatestExam() : onNavigate('exam'))}
          >
            {latestExam ? 'Review / New exam' : 'Practice exam'}
          </button>
        </div>

        <div className="study-row">
          <div>
            <div className="study-row-title">
              Honest Readiness &amp; Sources · {sources.length} PDFs ({totalPages} pages read)
            </div>
            <div className="study-row-desc">
              Graded baseline: <span className="mono">Lab 6 72% · Lab 7 87% · Lab 8 86% · Lab 9 pending</span> · Checks passed: <span className="mono">{checkedCount}/{TOPIC_LESSONS.length}</span>.
              {' '}Not uploaded: {MISSING_MATERIALS.map((m) => m.name).join(', ')}.
            </div>
          </div>
          <button type="button" className="btn-secondary" onClick={() => onNavigate('sources')}>
            Sources &amp; offline
          </button>
        </div>
      </section>
    </div>
  );
};
