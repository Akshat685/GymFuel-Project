import React, { useState } from 'react';
import { Dialog, DialogContent, DialogActions, useMediaQuery } from '@mui/material';
import Choice from './Choice';
import FoodPhotoField from './FoodPhotoField';
import { LuCheck, LuX, LuLoader2, LuTrash2 } from 'react-icons/lu';
import { useDispatch } from 'react-redux';
import { Notice } from '../ui';
import { useToastSlot } from '../Toast';

function fieldValue(record, path) {
  return path.split('.').reduce((value, key) => value?.[key], record);
}
function setField(record, path, value) {
  const [parent, child] = path.split('.');
  return child
    ? { ...record, [parent]: { ...record[parent], [child]: value } }
    : { ...record, [parent]: value };
}
export function draftFor(config, record) {
  const draft = structuredClone(record || config.empty);
  for (const { key, type } of config.fields) {
    if (type === 'date') draft[key] = String(draft[key] || '').slice(0, 10);
  }
  return draft;
}
export function toggleChoice(previous, choice, checked) {
  if (!checked) return previous.filter((v) => v !== choice);
  if (choice === 'None') return ['None'];
  return [...previous.filter((v) => v !== 'None'), choice];
}

function Field({ field, value, busy, change }) {
  const { key, label, type, optional, options, wide, choices, min, span, placeholder } = field;
  if (type === 'checkboxes')
    return (
      <fieldset className="check-options wide">
        <legend>{label}</legend>
        {choices.map((choice) => (
          <label key={choice}>
            <input
              type="checkbox"
              disabled={busy}
              checked={value.includes(choice)}
              onChange={(event) => change(toggleChoice(value, choice, event.target.checked))}
            />
            <span>{choice}</span>
          </label>
        ))}
      </fieldset>
    );
  const common = {
    id: 'record-' + key,
    name: key,
    required: !optional,
    disabled: busy,
    value,
    onChange: (event) => change(event.target.value),
  };
  return (
    <label className={'edit-field ' + (wide ? 'wide' : span || '')} htmlFor={common.id}>
      <span className="field-label">
        {label}
        {!optional && <span aria-hidden="true"> *</span>}
      </span>
      {options ? (
        <Choice {...common}>
          <option value="" hidden={!optional} disabled={!optional}>
            {placeholder || 'Choose ' + label.toLowerCase()}
          </option>
          {options.map((o) => {
            const [id, text] = Array.isArray(o) ? o : [o, o];
            return (
              <option key={id} value={id}>
                {text}
              </option>
            );
          })}
        </Choice>
      ) : type === 'textarea' ? (
        <textarea {...common} rows={3} placeholder={placeholder} />
      ) : (
        <input
          {...common}
          placeholder={placeholder}
          type={type || 'text'}
          min={min ?? (type === 'number' ? 0 : undefined)}
          step={type === 'number' ? 'any' : undefined}
          maxLength={type === 'number' ? undefined : 500}
        />
      )}
    </label>
  );
}

export default function RecordDialog({ config, action, onClose, onDone }) {
  const dispatch = useDispatch();
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState(() => draftFor(config, action.record));
  const [error, setError] = useState('');
  const { notify, toast, dismiss: clearToast } = useToastSlot();
  const [busy, setBusy] = useState(false);
  const [processing, setProcessing] = useState(false);
  const deleting = action.remove;
  const Icon = deleting ? LuTrash2 : config.icon;
  const title = (deleting ? 'Delete ' : draft._id ? 'Edit ' : 'Add ') + config.singular.toLowerCase();
  async function submit(event) {
    event.preventDefault();
    if (busy || processing || !open) return;
    clearToast();
    const blank =
      !deleting &&
      config.fields.find((f) => !f.optional && !String(fieldValue(draft, f.key) ?? '').trim());
    const problem = blank
      ? 'Enter a value for ' + blank.label + '.'
      : !deleting && config.validate?.(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const request = deleting
        ? config.remove(draft._id)
        : draft._id
          ? config.update(draft)
          : config.create(draft);
      await dispatch(request).unwrap();
      setOpen(false);
      const actionText = deleting ? 'deleted' : draft._id ? 'updated' : 'added';
      const photo =
        deleting || draft.image === undefined ? '' : draft.image ? ' Photo saved.' : ' Photo removed.';
      onDone(config.singular + ' ' + actionText + '.' + photo);
    } catch (e) {
      setBusy(false);
      const fallback = deleting ? 'Unable to delete. Try again.' : 'Unable to save. Try again.';
      notify(typeof e === 'string' ? e : e?.message || fallback, 'error');
    }
  }
  const dismiss = () => {
    if (!busy) setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onClose={dismiss}
      aria-labelledby="record-title"
      aria-describedby="record-help"
      maxWidth={deleting ? 'xs' : false}
      transitionDuration={reduce ? 0 : 240}
      TransitionProps={{ onExited: onClose }}
      PaperProps={{ className: 'edit-sheet ' + (deleting ? 'remove-sheet' : 'editor-' + config.kind) }}
    >
      <form onSubmit={submit} aria-busy={busy}>
        <header>
          <div>
            <span className="dialog-mark">
              <Icon aria-hidden size={21} />
            </span>
            <div>
              <h2 id="record-title">
                {title}
                {deleting ? '?' : ''}
              </h2>
              {!deleting && (
                <p id="record-help">
                  Fields marked <b>*</b> are required.
                </p>
              )}
            </div>
          </div>
          <button
            className="icon-btn"
            type="button"
            disabled={busy}
            onClick={dismiss}
            aria-label="Close dialog"
          >
            <LuX size={20} />
          </button>
        </header>
        {toast}
        {error && <Notice kind="bad">{error}</Notice>}
        <DialogContent>
          {deleting && (
            <p id="record-help">
              <>
                <strong>{config.name(draft)}</strong> will be removed from the shared workspace. This
                cannot be undone.
              </>
            </p>
          )}
          {!deleting && (
            <div className="record-form">
              {(config.kind === 'meals' || config.kind === 'foods') && (
                <FoodPhotoField
                  kind={config.kind}
                  record={action.record}
                  value={draft.image}
                  onChange={(image) => setDraft((prev) => ({ ...prev, image }))}
                  processing={processing}
                  setProcessing={setProcessing}
                  busy={busy}
                />
              )}
              {config.fields.map((field) => (
                <React.Fragment key={field.key}>
                  {field.section && <h3 className="group-label wide">{field.section}</h3>}
                  <Field
                    field={field}
                    busy={busy}
                    value={fieldValue(draft, field.key) ?? (field.type === 'checkboxes' ? [] : '')}
                    change={(value) => setDraft((prev) => setField(prev, field.key, value))}
                  />
                </React.Fragment>
              ))}
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <button type="button" className="btn outline" disabled={busy} onClick={dismiss}>
            Cancel
          </button>
          <button
            type="submit"
            className={'btn' + (deleting ? ' danger' : '')}
            disabled={busy || processing}
          >
            {busy ? (
              <LuLoader2 className="spinner" aria-hidden />
            ) : (
              !deleting && <LuCheck aria-hidden size={17} />
            )}
            {deleting ? (busy ? 'Deleting…' : 'Delete record') : busy ? 'Saving…' : 'Save changes'}
          </button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
