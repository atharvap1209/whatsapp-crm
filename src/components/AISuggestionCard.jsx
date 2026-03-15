import React, { useState } from 'react';
import { Sparkles, Check, Edit2, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../lib/utils';

const INTENT_CONFIG = {
  'I-01': { label: 'New Contact', color: 'bg-slate-100 text-slate-600' },
  'I-02': { label: 'New Enquiry', color: 'bg-blue-100 text-blue-700' },
  'I-03': { label: 'Deal Creation', color: 'bg-blue-100 text-blue-700' },
  'I-05': { label: 'Order Confirmation', color: 'bg-green-100 text-green-700' },
};

const CONFIDENCE_CONFIG = {
  HIGH: { label: 'High confidence', color: 'bg-green-100 text-green-700' },
  MEDIUM: { label: 'Medium confidence', color: 'bg-amber-100 text-amber-700' },
};

export default function AISuggestionCard({ suggestion, onConfirm, onDismiss }) {
  const [editMode, setEditMode] = useState(false);
  const [editedAction, setEditedAction] = useState(suggestion.actionDesc);
  const [expanded, setExpanded] = useState(true);

  const intentCfg = INTENT_CONFIG[suggestion.intent] || { label: suggestion.intent, color: 'bg-slate-100 text-slate-600' };
  const confidenceCfg = CONFIDENCE_CONFIG[suggestion.confidence] || CONFIDENCE_CONFIG.MEDIUM;

  /* Highlight key words in the message excerpt */
  function renderHighlighted(text, highlights = []) {
    if (!highlights?.length) {
      return <span className="text-slate-500 italic text-xs">"{text}"</span>;
    }
    const lowerText = text.toLowerCase();
    const positions = [];
    for (const word of highlights) {
      const idx = lowerText.indexOf(word.toLowerCase());
      if (idx !== -1) positions.push({ idx, end: idx + word.length });
    }
    positions.sort((a, b) => a.idx - b.idx);
    // Deduplicate overlapping
    const merged = [];
    for (const p of positions) {
      if (merged.length && p.idx < merged[merged.length - 1].end) continue;
      merged.push(p);
    }
    const result = [];
    let lastIdx = 0;
    result.push(<span key="open" className="text-slate-500 italic text-xs">"</span>);
    for (const pos of merged) {
      if (pos.idx > lastIdx) {
        result.push(<span key={`t${lastIdx}`} className="text-slate-500 italic text-xs">{text.slice(lastIdx, pos.idx)}</span>);
      }
      result.push(
        <span key={`h${pos.idx}`} className="text-blue-700 font-semibold bg-blue-100 rounded px-0.5">
          {text.slice(pos.idx, pos.end)}
        </span>
      );
      lastIdx = pos.end;
    }
    if (lastIdx < text.length) {
      result.push(<span key="tail" className="text-slate-500 italic text-xs">{text.slice(lastIdx)}</span>);
    }
    result.push(<span key="close" className="text-slate-500 italic text-xs">"</span>);
    return <span>{result}</span>;
  }

  return (
    <div className={cn(
      'bg-blue-50 border border-blue-200 rounded-xl overflow-hidden',
      'ai-card-enter'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-blue-100">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <Sparkles size={13} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700">AI Suggestion</span>
          </div>
          <span className={cn('text-[10px] font-semibold px-2 py-0.5 rounded-full', intentCfg.color)}>
            {intentCfg.label}
          </span>
          <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', confidenceCfg.color)}>
            {confidenceCfg.label}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setExpanded(e => !e)}
            className="p-1 text-blue-400 hover:text-blue-600 transition-colors rounded">
            {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
          <button onClick={onDismiss}
            className="p-1 text-blue-400 hover:text-blue-600 transition-colors rounded">
            <X size={14} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 py-3 space-y-2.5">
          {/* What AI read */}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-400 block mb-1">
              AI read
            </span>
            <div className="text-xs leading-relaxed">
              {renderHighlighted(suggestion.messageExcerpt, suggestion.highlightWords)}
            </div>
          </div>

          {/* Proposed action */}
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-400 block mb-1">
              Proposed action
            </span>
            {editMode ? (
              <input
                value={editedAction}
                onChange={e => setEditedAction(e.target.value)}
                className="w-full text-xs px-2.5 py-1.5 bg-white border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                autoFocus
              />
            ) : (
              <p className="text-xs font-medium text-slate-800 leading-relaxed">{editedAction}</p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 pt-1">
            <button onClick={onConfirm}
              className="flex items-center gap-1.5 h-7 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors">
              <Check size={12} />
              Confirm
            </button>

            {!editMode ? (
              <button onClick={() => setEditMode(true)}
                className="flex items-center gap-1.5 h-7 px-3 bg-white hover:bg-slate-50 border border-blue-200 text-blue-600 text-xs font-medium rounded-lg transition-colors">
                <Edit2 size={11} />
                Edit
              </button>
            ) : (
              <button onClick={() => { setEditMode(false); }}
                className="flex items-center gap-1.5 h-7 px-3 bg-white hover:bg-slate-50 border border-blue-200 text-blue-600 text-xs font-medium rounded-lg transition-colors">
                <Check size={11} />
                Done
              </button>
            )}

            <button onClick={onDismiss}
              className="h-7 px-3 text-xs text-slate-400 hover:text-slate-600 transition-colors">
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
