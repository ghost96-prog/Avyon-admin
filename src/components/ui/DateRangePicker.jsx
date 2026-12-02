// src/components/ui/DateRangePicker.jsx
//
// One panel for choosing a reporting period: quick presets + From / To dates, with an explicit
// Cancel / Apply footer. NOTHING is loaded until the person presses Apply — picking a preset or
// editing a date only changes the draft inside the panel. The ‹ › arrows beside it step the
// current period and load immediately (that is their whole purpose).

import React, { useState, useEffect, useRef } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import {
  DATE_PRESETS,
  computePresetRange,
  formatRangeLabel,
  toLocalDateString,
  parseLocalDate,
  startOfToday,
} from '../../utils/dateRange';

export default function DateRangePicker({ value, onApply, onStep, canStepForward = true }) {
  // value = { start: Date, end: Date, presetId: string|'custom', type: string }
  const [open, setOpen] = useState(false);
  const [draftPreset, setDraftPreset] = useState(value.presetId);
  const [draftStart, setDraftStart] = useState(toLocalDateString(value.start));
  const [draftEnd, setDraftEnd] = useState(toLocalDateString(value.end));
  const rootRef = useRef(null);

  const today = toLocalDateString(startOfToday());

  const openPanel = () => {
    // Always open on what is currently applied.
    setDraftPreset(value.presetId);
    setDraftStart(toLocalDateString(value.start));
    setDraftEnd(toLocalDateString(value.end));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  const choosePreset = (id) => {
    const r = computePresetRange(id);
    setDraftPreset(id);
    setDraftStart(toLocalDateString(r.start));
    setDraftEnd(toLocalDateString(r.end));
  };

  const editStart = (v) => {
    setDraftPreset('custom');
    setDraftStart(v);
    if (v && draftEnd && v > draftEnd) setDraftEnd(v);
  };
  const editEnd = (v) => {
    setDraftPreset('custom');
    setDraftEnd(v);
    if (v && draftStart && v < draftStart) setDraftStart(v);
  };

  const valid = !!draftStart && !!draftEnd && draftStart <= draftEnd;

  const apply = () => {
    if (!valid) return;
    const preset = DATE_PRESETS.find((p) => p.id === draftPreset);
    const presetRange = preset ? computePresetRange(draftPreset) : null;
    onApply({
      start: parseLocalDate(draftStart),
      end: parseLocalDate(draftEnd),
      presetId: preset ? draftPreset : 'custom',
      type: presetRange ? presetRange.type : 'custom',
    });
    setOpen(false);
  };

  const label = formatRangeLabel(value.start, value.end);
  const presetLabel = DATE_PRESETS.find((p) => p.id === value.presetId)?.label;

  const arrowCls =
    'w-9 h-9 flex items-center justify-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-neutral-bg)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors';

  return (
    <div className="relative flex items-center gap-2" ref={rootRef}>
      <button type="button" onClick={() => onStep(-1)} aria-label="Previous period" className={arrowCls}>
        <ChevronLeft className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="h-9 inline-flex items-center gap-2 pl-3 pr-2.5 rounded-lg border border-[var(--color-border)] bg-white text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-neutral-bg)] transition-colors min-w-[210px] justify-between"
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <CalendarDays className="w-4 h-4 text-[var(--color-brand-600)] shrink-0" />
          <span className="truncate">
            {presetLabel ? <span className="text-[var(--color-text-muted)] font-normal">{presetLabel} · </span> : null}
            {label}
          </span>
        </span>
        <ChevronDown className={`w-4 h-4 text-[var(--color-text-muted)] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <button
        type="button"
        onClick={() => onStep(1)}
        disabled={!canStepForward}
        aria-label="Next period"
        className={arrowCls}
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose date range"
          className="absolute right-0 top-full mt-2 z-40 w-[min(94vw,520px)] bg-white rounded-2xl border border-[var(--color-border)] shadow-[var(--shadow-pop)] overflow-hidden"
        >
          <div className="grid sm:grid-cols-[170px_1fr]">
            {/* Presets */}
            <div className="p-2 border-b sm:border-b-0 sm:border-r border-[var(--color-border)] bg-[var(--color-bg)] grid grid-cols-3 sm:grid-cols-1 gap-1 sm:max-h-[300px] sm:overflow-y-auto">
              {DATE_PRESETS.map((p) => {
                const active = draftPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => choosePreset(p.id)}
                    className={`text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-white text-[var(--color-brand-700)] font-semibold shadow-sm ring-1 ring-[var(--color-border)]'
                        : 'text-[var(--color-text-muted)] hover:bg-white hover:text-[var(--color-text)]'
                    }`}
                  >
                    <span className="truncate">{p.label}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0 hidden sm:block" />}
                  </button>
                );
              })}
            </div>

            {/* Dates */}
            <div className="p-4 space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Custom range</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1">From</label>
                  <input
                    type="date"
                    value={draftStart}
                    max={today}
                    onChange={(e) => editStart(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text)] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1">To</label>
                  <input
                    type="date"
                    value={draftEnd}
                    onChange={(e) => editEnd(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text)] bg-white"
                  />
                </div>
              </div>
              <div className="rounded-lg bg-[var(--color-brand-50)] border border-[var(--color-brand-100)] px-3 py-2.5 text-xs text-[var(--color-brand-800)]">
                {valid ? (
                  <>Will load reports for <span className="font-semibold">{formatRangeLabel(parseLocalDate(draftStart), parseLocalDate(draftEnd))}</span>, from 00:00 on the first day to 23:59 on the last, in your local time.</>
                ) : (
                  'Pick a valid start and end date.'
                )}
              </div>
            </div>
          </div>

          {/* Footer — the Apply button */}
          <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-[var(--color-border)] bg-white">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-9 px-4 rounded-lg text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-neutral-bg)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={!valid}
              className="h-9 px-5 rounded-lg text-sm font-semibold text-white bg-[var(--color-brand-600)] hover:bg-[var(--color-brand-700)] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
