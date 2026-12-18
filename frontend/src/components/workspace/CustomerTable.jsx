import React, { useState } from 'react';
import { LuChevronDown, LuPhone, LuCalendarDays, LuClipboardList } from 'react-icons/lu';
import { GoalTag } from './RecordArt';

const date = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';
const headings = ['Customer', 'Goal', 'Membership', 'Measurements', 'Emergency contact', 'Actions'];

function CustomerRow({ person, actions }) {
  const [open, setOpen] = useState(false);
  const {
    name,
    email,
    phone,
    goal,
    age,
    gender,
    weight,
    height,
    dietPreference,
    subscription,
    emergencyContact,
    startDate,
    endDate,
    medicalConditions,
    _id,
  } = person;
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  const tone = (name?.charCodeAt(0) || 0) % 5;
  const today = new Date().toLocaleDateString('sv-SE');
  const expired = endDate && endDate.slice(0, 10) < today;
  const upcoming = startDate && startDate.slice(0, 10) > today;
  const toggle = () => setOpen((v) => !v);
  return (
    <>
      <tr className={open ? 'is-expanded' : ''} role="row">
        <td role="cell">
          <div className="person">
            <span className={'monogram ink-' + tone} aria-hidden>
              {initials}
            </span>
            <div>
              <button type="button" onClick={toggle} aria-expanded={open}>
                {name}
              </button>
              <small title={email}>{email}</small>
            </div>
          </div>
        </td>
        <td role="cell">
          <span className="cell-label" aria-hidden>
            Goal
          </span>
          <GoalTag name={goal} />
          <small>
            {dietPreference === 'Veg'
              ? 'Vegetarian'
              : dietPreference === 'Non-Veg'
                ? 'Non-vegetarian'
                : dietPreference}
          </small>
        </td>
        <td role="cell">
          <span className="cell-label" aria-hidden>
            Membership
          </span>
          <strong>{subscription}</strong>
          <small className={expired ? 'expired' : ''}>
            {expired ? 'Ended' : upcoming ? 'Starts' : 'Until'} {date(upcoming ? startDate : endDate)}
          </small>
        </td>
        <td role="cell">
          <span className="cell-label" aria-hidden>
            Measurements
          </span>
          <strong>
            {weight} kg · {height} cm
          </strong>
          <small>
            {age} yrs · {gender}
          </small>
        </td>
        <td role="cell">
          <span className="cell-label" aria-hidden>
            Emergency contact
          </span>
          <strong>{emergencyContact?.name}</strong>
          <small>{emergencyContact?.phone}</small>
        </td>
        <td role="cell">
          <div className="customer-actions">
            {actions(person)}
            <button
              className="icon-btn expand-row"
              aria-label={(open ? 'Hide' : 'Show') + ' details for ' + name}
              aria-expanded={open}
              aria-controls={open ? 'details-' + _id : undefined}
              title="Contact and notes"
              onClick={toggle}
            >
              <LuChevronDown size={18} />
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr className="more-row" role="row" id={'details-' + _id}>
          <td role="cell" colSpan={headings.length}>
            <dl>
              <div>
                <dt>
                  <LuPhone />
                  Phone number
                </dt>
                <dd>{phone || 'Unavailable'}</dd>
                <dd>{email}</dd>
              </div>
              <div>
                <dt>
                  <LuCalendarDays />
                  Membership dates
                </dt>
                <dd>
                  {date(startDate)} – {date(endDate)}
                </dd>
              </div>
              <div>
                <dt>
                  <LuClipboardList />
                  Medical conditions and notes
                </dt>
                <dd>{medicalConditions || 'No notes recorded.'}</dd>
              </div>
            </dl>
          </td>
        </tr>
      )}
    </>
  );
}
export default function CustomerTable({ records, actions }) {
  return (
    <div className="people-wrap">
      <table className="people-table" role="table">
        <caption className="sr-only">Customer records</caption>
        <thead role="rowgroup">
          <tr role="row">
            {headings.map((label) => (
              <th key={label} scope="col" role="columnheader">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {records.map((person) => (
            <CustomerRow key={person._id} person={person} actions={actions} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
