import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Button,
  CodeBlock,
  IconCodeOutlineRegular,
  SegmentedControl,
  Switch,
} from '@deepseek-ai/dsh-client-ui-primitives';
import {
  DEFAULT_SETTINGS,
  MAX_NOTE_CHARS,
  MAX_SAMPLE_CHARS,
  type AdHocNoteAction,
  type StyleMemoryMode,
  type StyleMemorySettingsPatch,
  type StyleMemorySnapshot,
} from '../core/types.js';
import { rpc } from './rpc.js';

type Translator = (key: string, params?: Record<string, unknown>) => string;

const EMPTY_SNAPSHOT: StyleMemorySnapshot = {
  settings: DEFAULT_SETTINGS,
  summaryMarkdown: '',
  handbookMarkdown: '',
  rollouts: [],
  notes: [],
  lastConsolidatedAt: null,
  lastError: null,
  busy: false,
  stats: {
    rolloutCount: 0,
    signalCount: 0,
    sampleCount: 0,
    noteCount: 0,
    summaryBytes: 0,
    totalLookups: 0,
  },
};

export function StyleMemorySettingsSection({ ctx, t }: { ctx: any; t: Translator }) {
  const [snapshot, setSnapshot] = useState<StyleMemorySnapshot>(EMPTY_SNAPSHOT);
  const [loaded, setLoaded] = useState(false);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);

  const [noteAction, setNoteAction] = useState<AdHocNoteAction>('add');
  const [noteQuote, setNoteQuote] = useState('');
  const [noteText, setNoteText] = useState('');

  const [sampleLabel, setSampleLabel] = useState('');
  const [sampleText, setSampleText] = useState('');
  const [exportedSkill, setExportedSkill] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const modeId = useId();
  const saves = useRef(Promise.resolve());

  useEffect(() => {
    const controller = new AbortController();
    rpc<StyleMemorySnapshot>(ctx, 'snapshot', {}, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSnapshot(data);
        setLoaded(true);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setStatus({ text: String(error?.message ?? error), error: true });
        }
      });
    return () => controller.abort();
  }, [ctx]);

  const runAction = (task: () => Promise<StyleMemorySnapshot>, okMessage?: string) => {
    setWorking(true);
    setStatus(null);
    saves.current = saves.current.then(async () => {
      try {
        const next = await task();
        setSnapshot(next);
        setConfirmReset(false);
        if (okMessage) setStatus({ text: okMessage });
      } catch (error) {
        setStatus({
          text: error instanceof Error ? error.message : String(error),
          error: true,
        });
      } finally {
        setWorking(false);
      }
    });
  };

  const patchSettings = (patch: StyleMemorySettingsPatch) => {
    setSnapshot((cur) => ({ ...cur, settings: { ...cur.settings, ...patch } }));
    runAction(() => rpc<StyleMemorySnapshot>(ctx, 'updateSettings', { ...patch }), t('settings.saved'));
  };

  const onAddNote = () => {
    if (!noteText.trim() && !noteQuote.trim()) return;
    const payload = {
      action: noteAction,
      quote: noteQuote.trim() || undefined,
      text: noteText.trim(),
    };
    setNoteQuote('');
    setNoteText('');
    runAction(() => rpc<StyleMemorySnapshot>(ctx, 'addNote', payload), t('settings.notes.added'));
  };

  const onAnalyzeSample = () => {
    if (!sampleText.trim()) return;
    const payload = { label: sampleLabel.trim() || undefined, text: sampleText.trim() };
    setSampleLabel('');
    setSampleText('');
    runAction(() => rpc<StyleMemorySnapshot>(ctx, 'analyzeSample', payload), t('settings.sample.analyzed'));
  };

  const onExportSkill = async () => {
    setWorking(true);
    setStatus(null);
    try {
      const res = await rpc<{ filename: string; content: string }>(ctx, 'exportSkill', {});
      setExportedSkill(res.content);
      setStatus({ text: t('settings.actions.exported') });
    } catch (error) {
      setStatus({ text: error instanceof Error ? error.message : String(error), error: true });
    } finally {
      setWorking(false);
    }
  };

  const { settings, stats, notes, rollouts, summaryMarkdown } = snapshot;
  const disabled = !loaded || working;

  return (
    <div className="dsm-settings">
      <div className="dsm-stats">
        <div className="dsm-stat-card">
          <span className="dsm-stat-value">{stats.rolloutCount}</span>
          <span className="dsm-stat-label">{t('settings.stats.sessions')}</span>
        </div>
        <div className="dsm-stat-card">
          <span className="dsm-stat-value">{stats.signalCount}</span>
          <span className="dsm-stat-label">{t('settings.stats.signals')}</span>
        </div>
        <div className="dsm-stat-card">
          <span className="dsm-stat-value">{stats.sampleCount}</span>
          <span className="dsm-stat-label">{t('settings.stats.samples')}</span>
        </div>
        <div className="dsm-stat-card">
          <span className="dsm-stat-value">{`${(stats.summaryBytes / 1024).toFixed(1)} KB`}</span>
          <span className="dsm-stat-label">{t('settings.stats.summarySize')}</span>
        </div>
      </div>

      <section className="dsm-section">
        <h3 className="dsm-section-title">{t('settings.mode.title')}</h3>
        <p className="dsm-section-desc">{t('settings.mode.description')}</p>
        <SegmentedControl<StyleMemoryMode>
          id={modeId}
          aria-label={t('settings.mode.title')}
          value={settings.mode}
          disabled={disabled}
          onChange={(mode) => patchSettings({ mode })}
          options={[
            { value: 'understand', label: t('settings.mode.understand') },
            { value: 'mirror', label: t('settings.mode.mirror') },
          ]}
        />
      </section>

      <section className="dsm-section">
        <div className="dsm-row">
          <div className="dsm-row-meta">
            <span className="dsm-row-label">{t('settings.enabled.title')}</span>
            <span className="dsm-row-hint">{t('settings.enabled.hint')}</span>
          </div>
          <Switch
            label={t('settings.enabled.title')}
            checked={settings.enabled}
            disabled={disabled}
            onChange={(enabled) => patchSettings({ enabled })}
          />
        </div>
        <div className="dsm-row">
          <div className="dsm-row-meta">
            <span className="dsm-row-label">{t('settings.autoLearn.title')}</span>
            <span className="dsm-row-hint">{t('settings.autoLearn.hint')}</span>
          </div>
          <Switch
            label={t('settings.autoLearn.title')}
            checked={settings.autoLearn}
            disabled={disabled || !settings.enabled}
            onChange={(autoLearn) => patchSettings({ autoLearn })}
          />
        </div>
        <div className="dsm-row">
          <div className="dsm-row-meta">
            <span className="dsm-row-label">{t('settings.injectProfile.title')}</span>
            <span className="dsm-row-hint">{t('settings.injectProfile.hint')}</span>
          </div>
          <Switch
            label={t('settings.injectProfile.title')}
            checked={settings.injectProfile}
            disabled={disabled || !settings.enabled}
            onChange={(injectProfile) => patchSettings({ injectProfile })}
          />
        </div>
        <div className="dsm-row">
          <div className="dsm-row-meta">
            <span className="dsm-row-label">{t('settings.subagents.title')}</span>
            <span className="dsm-row-hint">{t('settings.subagents.hint')}</span>
          </div>
          <Switch
            label={t('settings.subagents.title')}
            checked={settings.applyToSubagents}
            disabled={disabled || !settings.enabled}
            onChange={(applyToSubagents) => patchSettings({ applyToSubagents })}
          />
        </div>
      </section>

      <section className="dsm-section">
        <div className="dsm-actions">
          <Button
            variant="primary"
            size="sm"
            disabled={disabled}
            onClick={() =>
              runAction(() => rpc<StyleMemorySnapshot>(ctx, 'consolidate', {}), t('settings.actions.consolidated'))
            }
          >
            {t('settings.actions.consolidate')}
          </Button>
          <Button variant="outline" size="sm" disabled={disabled} onClick={() => void onExportSkill()}>
            {t('settings.actions.exportSkill')}
          </Button>
          {confirmReset ? (
            <>
              <Button
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() =>
                  runAction(() => rpc<StyleMemorySnapshot>(ctx, 'reset', {}), t('settings.actions.resetDone'))
                }
              >
                {t('settings.actions.confirmReset')}
              </Button>
              <Button variant="ghost" size="sm" disabled={disabled} onClick={() => setConfirmReset(false)}>
                {t('settings.actions.cancel')}
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" disabled={disabled} onClick={() => setConfirmReset(true)}>
              {t('settings.actions.reset')}
            </Button>
          )}
        </div>
      </section>

      <section className="dsm-card">
        <h3 className="dsm-section-title">{t('settings.notes.title')}</h3>
        <p className="dsm-section-desc">{t('settings.notes.description')}</p>
        <div className="dsm-input-row">
          <select
            className="dsm-select"
            aria-label={t('settings.notes.actionLabel')}
            value={noteAction}
            disabled={disabled}
            onChange={(e) => setNoteAction(e.target.value as AdHocNoteAction)}
          >
            <option value="add">{t('settings.notes.actionAdd')}</option>
            <option value="correct">{t('settings.notes.actionCorrect')}</option>
            <option value="forget">{t('settings.notes.actionForget')}</option>
          </select>
          <input
            className="dsm-input"
            value={noteQuote}
            maxLength={140}
            disabled={disabled}
            placeholder={t('settings.notes.quotePlaceholder')}
            onChange={(e) => setNoteQuote(e.target.value)}
          />
          <input
            className="dsm-input"
            value={noteText}
            maxLength={MAX_NOTE_CHARS}
            disabled={disabled}
            placeholder={t('settings.notes.textPlaceholder')}
            onChange={(e) => setNoteText(e.target.value)}
          />
          <Button
            variant="outline"
            size="sm"
            disabled={disabled || (!noteText.trim() && !noteQuote.trim())}
            onClick={onAddNote}
          >
            {t('settings.notes.submit')}
          </Button>
        </div>
        {notes.length > 0 ? (
          <div className="dsm-list">
            {notes.map((note) => (
              <div key={note.id} className="dsm-list-item">
                <div className="dsm-list-main">
                  <div>
                    <span className={`dsm-badge${note.action === 'forget' ? ' dsm-badge-forget' : ''}`}>
                      {note.action}
                    </span>
                    {note.quote && <span className="dsm-quote">{`"${note.quote}"`}</span>}
                  </div>
                  <span>{note.text}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    runAction(
                      () => rpc<StyleMemorySnapshot>(ctx, 'removeNote', { id: note.id }),
                      t('settings.notes.removed'),
                    )
                  }
                >
                  {t('settings.notes.remove')}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="dsm-empty">{t('settings.notes.empty')}</p>
        )}
      </section>

      <section className="dsm-card">
        <h3 className="dsm-section-title">{t('settings.sample.title')}</h3>
        <p className="dsm-section-desc">{t('settings.sample.description')}</p>
        <input
          className="dsm-input"
          value={sampleLabel}
          maxLength={60}
          disabled={disabled}
          placeholder={t('settings.sample.labelPlaceholder')}
          onChange={(e) => setSampleLabel(e.target.value)}
        />
        <textarea
          className="dsm-textarea"
          value={sampleText}
          maxLength={MAX_SAMPLE_CHARS}
          disabled={disabled}
          placeholder={t('settings.sample.textPlaceholder')}
          onChange={(e) => setSampleText(e.target.value)}
        />
        <div className="dsm-actions">
          <Button variant="outline" size="sm" disabled={disabled || !sampleText.trim()} onClick={onAnalyzeSample}>
            {t('settings.sample.submit')}
          </Button>
        </div>
      </section>

      {exportedSkill && (
        <section className="dsm-section">
          <h3 className="dsm-section-title">
            <IconCodeOutlineRegular size={16} aria-hidden="true" />
            {t('settings.export.title')}
          </h3>
          <CodeBlock
            className="dsm-preview"
            code={exportedSkill}
            lang="markdown"
            lineNumbers
            copyLabel={t('settings.preview.copy')}
            copiedLabel={t('settings.preview.copied')}
          />
        </section>
      )}

      <section className="dsm-section">
        <h3 className="dsm-section-title">
          <IconCodeOutlineRegular size={16} aria-hidden="true" />
          {t('settings.preview.title')}
        </h3>
        {loaded &&
          (summaryMarkdown.trim() ? (
            <CodeBlock
              className="dsm-preview"
              code={summaryMarkdown}
              lang="markdown"
              lineNumbers
              copyLabel={t('settings.preview.copy')}
              copiedLabel={t('settings.preview.copied')}
            />
          ) : (
            <p className="dsm-empty">{t('settings.preview.empty')}</p>
          ))}
      </section>

      {rollouts.length > 0 && (
        <section className="dsm-section">
          <h3 className="dsm-section-title">{t('settings.rollouts.title')}</h3>
          <div className="dsm-list">
            {rollouts.slice(0, 10).map((r) => (
              <div key={r.sessionId} className="dsm-list-item">
                <div className="dsm-list-main">
                  <span className="dsm-row-label">{r.slug}</span>
                  <span className="dsm-row-hint">
                    {`${r.phrasingSignals.length} signals · ${r.writingSamples.length} samples · usage ${r.usageCount}`}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() =>
                    runAction(
                      () => rpc<StyleMemorySnapshot>(ctx, 'deleteRollout', { sessionId: r.sessionId }),
                      t('settings.rollouts.deleted'),
                    )
                  }
                >
                  {t('settings.notes.remove')}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <div role="status" className={`dsm-status${status?.error ? ' dsm-error' : ''}`}>
        {status?.text ?? snapshot.lastError ?? ''}
      </div>
    </div>
  );
}
