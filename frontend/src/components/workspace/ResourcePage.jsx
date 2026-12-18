import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  LuArrowUpDown,
  LuLayoutGrid,
  LuList,
  LuSlidersHorizontal,
  LuArrowLeft,
  LuArrowRight,
  LuSearch,
  LuPencil,
  LuPlus,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import { Notice } from '../ui';
import CustomerTable from './CustomerTable';
import Choice from './Choice';
import { Ingredient, CategoryCover } from './RecordArt';
import RecordDialog from './RecordDialog';

export function PageHeading({ eyebrow = 'Coach workspace', title, description, children }) {
  return (
    <div className="page-heading">
      <div>
        <p className="kicker">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

function RecordActions({ name, edit, remove }) {
  return (
    <div className="record-actions">
      <button className="icon-btn edit-record" title="Edit" aria-label={'Edit ' + name} onClick={edit}>
        <LuPencil size={16} aria-hidden /> <span className="sr-only">Edit</span>
      </button>
      <button className="icon-btn trash" aria-label={'Delete ' + name} title="Delete" onClick={remove}>
        <LuTrash2 size={17} />
      </button>
    </div>
  );
}

function Results({ config, records, setAction, compact }) {
  const actions = (record) => (
    <RecordActions
      name={config.name(record)}
      edit={() => setAction({ record })}
      remove={() => setAction({ record, remove: true })}
    />
  );
  if (config.table) return <CustomerTable records={records} actions={actions} />;
  const food = config.kind === 'foods',
    collection = config.kind === 'collections';
  return (
    <div className={'resource-grid ' + config.kind + (compact ? ' list-view' : '')}>
      {records.map((record) => (
        <article key={record._id} className="resource-card">
          {config.renderCard ? (
            config.renderCard(record, actions(record))
          ) : (
            <>
              {collection && <CategoryCover name={config.name(record)} />}
              <div className="record-body">
                <header>
                  {food && <Ingredient food={record} />}
                  <div className="record-heading">
                    {config.badge && <div className="record-kind">{config.badge(record)}</div>}
                    <h2>{config.name(record)}</h2>
                  </div>
                  {actions(record)}
                </header>
                {config.render(record)}
              </div>
            </>
          )}
        </article>
      ))}
    </div>
  );
}

export default function ResourcePage({ config, filter, toolbar, filterKey }) {
  const dispatch = useDispatch();
  const records = useSelector(config.select);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetchRecords = config.fetch;
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await dispatch(fetchRecords()).unwrap();
    } catch (e) {
      setError(typeof e === 'string' ? e : e?.message || 'Couldn’t load records.');
    } finally {
      setLoading(false);
    }
  }, [dispatch, fetchRecords]);
  useEffect(() => {
    load();
  }, [load]);
  // Switching category resets the local results without downloading the entire library again.
  return <RecordList key={filterKey} {...{ config, filter, toolbar, records, loading, error, load }} />;
}

function RecordList({ config, filter, toolbar, records, loading, error, load }) {
  const [notice, setNotice] = useState('');
  const [action, setAction] = useState(null);
  const [query, setQuery] = useState('');
  const [choice, setChoice] = useState('');
  const [order, setOrder] = useState('');
  const [compact, setCompact] = useState(false);
  const sortable = config.kind === 'foods' || config.kind === 'meals';
  const [page, setPage] = useState(1);
  const search = useRef(null);
  const { facet, search: describe, name: recordName, icon: Icon } = config;
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = records.filter(
      (r) =>
        (!filter || filter(r)) &&
        (!choice || r[facet.key] === choice) &&
        String(describe(r)).toLowerCase().includes(term),
    );
    if (order === 'name')
      matches.sort((a, b) => String(recordName(a)).localeCompare(String(recordName(b))));
    if (order === 'protein') matches.sort((a, b) => b.protein - a.protein);
    if (order === 'calories') matches.sort((a, b) => a.calories - b.calories);
    return matches;
  }, [query, choice, records, describe, filter, facet, order, recordName]);
  const size = 12;
  const total = Math.max(1, Math.ceil(visible.length / size));
  const current = Math.min(total, page);
  const slice = visible.slice((current - 1) * size, current * size);
  const filtered = Boolean(query || choice || filter);
  function flip(to) {
    setPage(to);
    search.current.focus();
  }
  function done(message) {
    setNotice(message);
    if (!action.record) {
      setQuery('');
      setChoice('');
      setOrder('');
      const count = filter ? records.filter(filter).length : records.length;
      setPage(Math.ceil((count + 1) / size));
    }
  }
  return (
    <section className={'resource-page ' + config.kind + '-page'}>
      <PageHeading title={config.title} description={config.description} eyebrow={config.eyebrow}>
        <button
          className="btn"
          disabled={config.disabled || loading || !!error}
          onClick={() => setAction({})}
        >
          <LuPlus aria-hidden size={18} /> Add {config.singular.toLowerCase()}
        </button>
      </PageHeading>
      {notice && (
        <Notice
          kind="good"
          action={
            <button aria-label="Dismiss" onClick={() => setNotice('')}>
              <LuX />
            </button>
          }
        >
          {notice}
        </Notice>
      )}
      {toolbar}
      <div className="toolbar">
        <label className="search-field">
          <LuSearch aria-hidden size={18} />
          <span className="sr-only">Search {config.title.toLowerCase()}</span>
          <input
            ref={search}
            type="search"
            placeholder={config.placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </label>
        {facet && (
          <Choice
            icon={LuSlidersHorizontal}
            aria-label={'Filter by ' + facet.label}
            value={choice}
            onChange={(e) => {
              setChoice(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All {facet.label}</option>
            {facet.values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </Choice>
        )}
        {config.kind !== 'collections' && (
          <Choice
            icon={LuArrowUpDown}
            aria-label="Sort records"
            value={order}
            onChange={(e) => {
              setOrder(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Default order</option>
            <option value="name">Name A–Z</option>
            {sortable && <option value="protein">Highest protein</option>}
            {sortable && <option value="calories">Lowest calories</option>}
          </Choice>
        )}
        {!loading && !error && (
          <span className="result-count" role="status">
            {visible.length}{' '}
            {visible.length === 1
              ? config.singular.toLowerCase()
              : { foods: 'foods', people: 'customers', meals: 'meals', collections: 'categories' }[
                  config.kind
                ] || 'records'}
          </span>
        )}
        {sortable && (
          <div className="layout-controls" role="group" aria-label="View records">
            <button
              type="button"
              aria-pressed={!compact}
              title="Grid view"
              aria-label="Grid view"
              onClick={() => setCompact(false)}
            >
              <LuLayoutGrid />
            </button>
            <button
              type="button"
              aria-pressed={compact}
              title="List view"
              aria-label="List view"
              onClick={() => setCompact(true)}
            >
              <LuList size={19} />
            </button>
          </div>
        )}
      </div>
      {loading ? (
        <div className="skeleton" role="status">
          <span className="sr-only">Loading records…</span>
        </div>
      ) : error ? (
        <Notice kind="bad" action={<button onClick={load}>Retry</button>}>
          {error}
        </Notice>
      ) : !visible.length ? (
        <div className="empty-state">
          <Icon aria-hidden size={30} />
          <h2>{filtered ? 'No matching records' : 'No ' + config.title.toLowerCase() + ' yet'}</h2>
          <p>{filtered ? 'Try a different search or change your filters.' : config.emptyText}</p>
          {(query || choice) && (
            <button
              className="text-link"
              onClick={() => {
                setQuery('');
                setChoice('');
                search.current.focus();
              }}
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <Results compact={compact} config={config} records={slice} setAction={setAction} />
      )}
      {total > 1 && !error && !loading && (
        <nav className="pagination" aria-label="Record pages">
          <button className="btn outline" disabled={current === 1} onClick={() => flip(current - 1)}>
            <LuArrowLeft />
            Previous
          </button>
          <span>
            {current} / {total}
          </span>
          <button className="btn outline" disabled={current === total} onClick={() => flip(current + 1)}>
            Next
            <LuArrowRight />
          </button>
        </nav>
      )}
      {action && (
        <RecordDialog config={config} action={action} onClose={() => setAction(null)} onDone={done} />
      )}
    </section>
  );
}
