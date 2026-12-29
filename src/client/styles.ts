export const STYLE_MEMORY_CSS = `
.dsm-settings {
  display: flex;
  flex-direction: column;
  gap: 20px;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 13px;
}

.dsm-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.dsm-stat-card {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(148, 163, 184, 0.24));
  background: var(--dsw-alias-bg-layer-2, rgba(148, 163, 184, 0.06));
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.dsm-stat-value {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsm-stat-label {
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsm-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dsm-section-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #111827);
  display: flex;
  align-items: center;
  gap: 6px;
}

.dsm-section-desc {
  margin: 0;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #64748b);
  line-height: 1.5;
}

.dsm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(148, 163, 184, 0.16));
}

.dsm-row:last-child {
  border-bottom: none;
}

.dsm-row-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dsm-row-label {
  font-weight: 500;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsm-row-hint {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsm-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.dsm-card {
  padding: 14px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(148, 163, 184, 0.24));
  background: var(--dsw-alias-bg-layer-2, rgba(148, 163, 184, 0.05));
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dsm-input-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.dsm-input,
.dsm-select,
.dsm-textarea {
  font: inherit;
  color: var(--dsw-alias-label-primary, #111827);
  background: var(--dsw-alias-bg-base, #ffffff);
  border: 1px solid var(--dsw-alias-border-l2, rgba(148, 163, 184, 0.3));
  border-radius: 8px;
  padding: 7px 10px;
  outline: none;
}

.dsm-input:focus,
.dsm-select:focus,
.dsm-textarea:focus {
  border-color: var(--dsw-alias-brand-primary, #3a7be0);
}

.dsm-input {
  flex: 1 1 180px;
  min-width: 140px;
}

.dsm-select {
  flex: 0 0 auto;
}

.dsm-textarea {
  width: 100%;
  min-height: 92px;
  resize: vertical;
  box-sizing: border-box;
  line-height: 1.5;
}

.dsm-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dsm-list-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(148, 163, 184, 0.18));
  background: var(--dsw-alias-bg-base, transparent);
}

.dsm-list-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.dsm-badge {
  display: inline-block;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 1px 6px;
  border-radius: 999px;
  margin-right: 6px;
  background: rgba(58, 123, 224, 0.12);
  color: var(--dsw-alias-brand-primary, #3a7be0);
}

.dsm-badge-forget {
  background: rgba(239, 68, 68, 0.12);
  color: #dc2626;
}

.dsm-quote {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  color: var(--dsw-alias-label-primary, #111827);
}

.dsm-empty {
  margin: 0;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsm-preview {
  max-height: 300px;
  overflow: auto;
}

.dsm-status {
  min-height: 18px;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #64748b);
}

.dsm-error {
  color: #dc2626;
}

@media (max-width: 640px) {
  .dsm-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
`;
