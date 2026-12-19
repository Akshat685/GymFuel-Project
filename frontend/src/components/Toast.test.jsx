import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { ToastProvider, useToast } from './Toast';

function Actions() {
  const notify = useToast();
  return (
    <>
      <button onClick={() => notify('Meal added.')}>Save</button>
      <button onClick={() => notify('Try again.', 'error')}>Fail</button>
    </>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  render(<ToastProvider><Actions /></ToastProvider>);
});
afterEach(() => vi.useRealTimers());

const advance = (ms) => act(() => { vi.advanceTimersByTime(ms); });

test('a new result replaces the old message and gets a fresh timer', () => {
  fireEvent.click(screen.getByText('Fail'));
  expect(screen.getByRole('alert')).toHaveTextContent('Try again.');
  advance(7000);
  fireEvent.click(screen.getByText('Save'));
  advance(1500);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Meal added.');
  advance(2500);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('hover and keyboard focus keep a toast readable until dismissal', () => {
  fireEvent.click(screen.getByText('Save'));
  const close = screen.getByRole('button', { name: 'Dismiss notification' });
  fireEvent.pointerMove(close, { pointerType: 'mouse' });
  advance(9000);
  expect(close).toBeVisible();
  fireEvent.focus(close);
  fireEvent.pointerLeave(close);
  advance(9000);
  expect(close).toBeVisible();
  fireEvent.click(close);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('touch interaction does not leave the timer paused', () => {
  fireEvent.click(screen.getByText('Save'));
  fireEvent.pointerMove(screen.getByRole('status'), { pointerType: 'touch' });
  advance(4000);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
