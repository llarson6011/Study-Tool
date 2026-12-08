import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, FileText, Globe, Sparkles } from 'lucide-react';
import { getExplainWhy } from '../data/explainWhy';

interface ExplainWhyBoxProps {
  topicId: string;
  itemId?: string;
  onOpenCitation?: (sourceId: string, pdfPage: number, label: string) => void;
  compactButton?: boolean;
}

export const ExplainWhyBox: React.FC<ExplainWhyBoxProps> = ({
  topicId,
  itemId,
  onOpenCitation,
  compactButton = false,
}) => {
  const [open, setOpen] = useState(false);
  const content = getExplainWhy(topicId, itemId);

  return (
    <div style={{ marginTop: compactButton ? 0 : 10 }}>
      <button
        type="button"
        className="btn-secondary"
        style={compactButton ? { padding: '6px 12px', minHeight: 34, fontSize: 13 } : undefined}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Sparkles size={14} />
        {open ? 'Hide explanation' : 'Explain why'}
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div
          className="card-subtle"
          style={{
            marginTop: 12,
            borderColor: 'var(--accent-border)',
            background: 'var(--surface)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '16px 18px',
          }}
        >
          <div>
            <div className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 4 }}>
              Why this is right · Plain-English Intuition
            </div>
            <strong style={{ display: 'block', fontSize: 15, marginBottom: 6 }}>{content.headline}</strong>
            <p className="muted" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>
              {content.intuition}
            </p>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 9,
              background: 'var(--surface-2)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="eyebrow" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <BookOpen size={12} />
                From your GEOG 104 materials
              </span>
              {onOpenCitation && (
                <button
                  type="button"
                  className="citation-btn"
                  onClick={() =>
                    onOpenCitation(
                      content.courseText.sourceId,
                      content.courseText.pdfPage,
                      content.courseText.sourceLabel,
                    )
                  }
                >
                  <FileText size={11} />
                  {content.courseText.sourceLabel}
                </button>
              )}
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text)', lineHeight: 1.55 }}>
              {content.courseText.quoteOrFact}
            </p>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: 9,
              background: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
            }}
          >
            <div className="eyebrow" style={{ color: 'var(--accent-ink)', marginBottom: 5, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Globe size={12} />
              Real-world example
            </div>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text)', lineHeight: 1.55 }}>
              {content.realWorldExample}
            </p>
          </div>

          {content.whyNotOthers && (
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              <strong style={{ color: 'var(--text)' }}>Why not the other choices: </strong>
              {content.whyNotOthers}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
