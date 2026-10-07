import UiIcon from './UiIcon';
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

export const getField = (record, path) => path.split('.').reduce((value, key) => value?.[key], record);
function setField(record, path, value) {
  const [parent, child] = path.split('.');
  return child ? { ...record, [parent]: { ...record[parent], [child]: value } } : { ...record, [parent]: value };
}
const message = error => typeof error === 'string' ? error : error?.message || 'Unable to save. Please try again.';

export function PageHeading({ eyebrow = 'WORKSPACE / LIBRARY', title, description, children }) {
  return <div className="page-heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{children}</div>;
}

/** Shared CRUD behavior keeps focus handling and failed-save recovery consistent. */
export default function ResourcePage({ config, filter, toolbar }) {
  const dispatch = useDispatch();
  const fetchRecords = config.fetch;
  const records = useSelector(config.select);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { await dispatch(fetchRecords()).unwrap(); } catch (failure) { setError(message(failure)); }
    finally { setLoading(false); }
  }, [dispatch, fetchRecords]);
  useEffect(() => { load(); }, [load]);
  const edit = record => { setFormError(''); setDraft(record ? structuredClone(record) : structuredClone(config.empty)); };
  const close = () => { if (!busy) { setDraft(null); setDeleting(null); setFormError(''); } };
  const save = async event => {
    event.preventDefault(); if (busy) return;
    const invalid = config.validate?.(draft);
    if (invalid) { setFormError(invalid); return; }
    setBusy(true); setFormError('');
    try {
      await dispatch(draft._id ? config.update(draft) : config.create(draft)).unwrap();
      setNotice(`${config.singular} ${draft._id ? 'updated' : 'added'}.`); setDraft(null);
    } catch (failure) { setFormError(message(failure)); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    setBusy(true); setFormError('');
    try { await dispatch(config.remove(deleting._id)).unwrap(); setNotice(`${config.singular} deleted.`); setDeleting(null); }
    catch (failure) { setFormError(message(failure)); }
    finally { setBusy(false); }
  };
  const visible = records.filter(record => (!filter || filter(record)) && config.search(record).toLowerCase().includes(query.toLowerCase().trim()));
  return <section className="resource-page"><PageHeading title={config.title} description={config.description}><button className="primary-button" disabled={config.disabled} onClick={() => edit(null)}>+ Add {config.singular.toLowerCase()}</button></PageHeading>
    {notice && <p className="save-notice" role="status">{notice}</p>}
    {error && <div className="workspace-error" role="alert">{error} <button className="quiet-button" onClick={load}>Retry</button></div>}
    {toolbar}
    <div className="resource-toolbar"><label className="search-field"><span className="sr-only">Search {config.title.toLowerCase()}</span><UiIcon name="search" /><input type="search" placeholder={`Search ${config.title.toLowerCase()}…`} value={query} onChange={event => setQuery(event.target.value)} /></label><span>{loading ? 'Loading…' : `${visible.length} ${visible.length === 1 ? 'record' : 'records'}`}</span></div>
    {loading ? <div className="empty-state" role="status">Loading {config.title.toLowerCase()}…</div> : !visible.length ? <div className="empty-state"><span className="empty-symbol" aria-hidden="true">◇</span><h2>{query ? 'No matching records' : `Your ${config.title.toLowerCase()} start here`}</h2><p>{query ? 'Try a different name or clear your search.' : config.emptyText}</p>{query && <button className="quiet-button" onClick={() => setQuery('')}>Clear search</button>}</div> : <div className={config.table ? 'table-scroll' : 'resource-grid'} tabIndex={config.table ? 0 : undefined} aria-label={config.table ? 'Customer records, scroll horizontally for more fields' : undefined}>
      {config.table ? <table><caption className="sr-only">Customer records</caption><thead><tr>{config.columns.map(column => <th scope="col" key={column.label}>{column.label}</th>)}<th scope="col">Actions</th></tr></thead><tbody>{visible.map(record => <tr key={record._id}>{config.columns.map(column => <td key={column.label}>{column.render(record)}</td>)}<td><div className="record-actions"><button className="quiet-button" aria-label={`Edit ${config.name(record)}`} onClick={() => edit(record)}>Edit</button><button className="quiet-button danger-text" aria-label={`Delete ${config.name(record)}`} onClick={() => { setFormError(''); setDeleting(record); }}>Delete</button></div></td></tr>)}</tbody></table> : visible.map((record, index) => <article className="resource-card" key={record._id}><div className="record-number">{String(index + 1).padStart(2, '0')} <span>{config.badge?.(record)}</span></div><h2>{config.name(record)}</h2>{config.render(record)}<div className="record-actions"><button className="quiet-button" onClick={() => edit(record)} aria-label={`Edit ${config.name(record)}`}>Edit <span aria-hidden="true">↗</span></button><button className="quiet-button danger-text" aria-label={`Delete ${config.name(record)}`} onClick={() => { setFormError(''); setDeleting(record); }}>Delete</button></div></article>)}
    </div>}
    <Dialog open={Boolean(draft)} onClose={close} aria-labelledby="record-dialog-title"><form onSubmit={save} aria-busy={busy}><DialogTitle id="record-dialog-title">{draft?._id ? 'Edit' : 'Add'} {config.singular.toLowerCase()}</DialogTitle><DialogContent><p className="dialog-hint">Fields marked * are required.</p>{formError && <p role="alert" className="workspace-error">{formError}</p>}<div className="record-form">{draft && config.fields.map(field => {
      const value = getField(draft, field.key) ?? '';
      const id = `record-${field.key}`;
      const common = { id, name: field.key, required: !field.optional, disabled: busy, value: field.type === 'date' ? String(value).slice(0, 10) : value, onChange: event => setDraft(previous => setField(previous, field.key, event.target.value)) };
      if (field.type === 'checkboxes') return <fieldset className="field-wide check-options" key={field.key}><legend>{field.label}</legend>{field.choices.map(choice => <label key={choice}><input type="checkbox" disabled={busy} checked={Array.isArray(value) && value.includes(choice)} onChange={event => setDraft(previous => setField(previous, field.key, event.target.checked ? [...(value || []), choice] : value.filter(item => item !== choice)))} />{choice}</label>)}</fieldset>;
      return <label className={field.wide ? 'field-wide' : ''} key={field.key} htmlFor={id}>{field.label}{!field.optional && ' *'}{field.options ? <select {...common}><option value="">Select…</option>{field.options.map(option => { const [key, label] = Array.isArray(option) ? option : [option, option]; return <option key={key} value={key}>{label}</option>; })}</select> : field.type === 'textarea' ? <textarea {...common} rows={3} /> : <input {...common} type={field.type || 'text'} min={field.min ?? (field.type === 'number' ? 0 : undefined)} step={field.type === 'number' ? 'any' : undefined} maxLength={field.type === 'number' ? undefined : 500} />}</label>;
    })}</div></DialogContent><DialogActions><Button disabled={busy} onClick={close}>Cancel</Button><Button type="submit" variant="contained" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button></DialogActions></form></Dialog>
    <Dialog open={Boolean(deleting)} onClose={close} aria-labelledby="delete-title" aria-describedby="delete-description"><DialogTitle id="delete-title">Delete {config.singular.toLowerCase()}?</DialogTitle><DialogContent><p id="delete-description">{deleting && config.name(deleting)} will be removed. This cannot be undone.</p>{formError && <p role="alert" className="workspace-error">{formError}</p>}</DialogContent><DialogActions><Button disabled={busy} onClick={close}>Cancel</Button><Button color="error" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete record'}</Button></DialogActions></Dialog>
  </section>;
}
