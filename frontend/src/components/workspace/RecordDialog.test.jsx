import { draftFor, toggleChoice } from './RecordDialog';
import { apiError } from '../../lib/api';

test('initializes UTC date fields without mutating the customer or nested details', () => {
  const record = { startDate: '2026-11-01T00:00:00.000Z', emergencyContact: { name: 'Taylor' } };
  const draft = draftFor({ fields: [{ key: 'startDate', type: 'date' }] }, record);
  expect(draft.startDate).toBe('2026-11-01');
  draft.emergencyContact.name = 'New name';
  expect(record.emergencyContact.name).toBe('Taylor');
  expect(record.startDate).toContain('T00:00');
});

test('None cannot contradict another dietary restriction', () => {
  expect(toggleChoice(['None'], 'Vegan', true)).toEqual(['Vegan']);
  expect(toggleChoice(['Vegan', 'Vegetarian'], 'None', true)).toEqual(['None']);
  expect(toggleChoice(['Vegan', 'Gluten-Free'], 'Vegan', false)).toEqual(['Gluten-Free']);
});

test('server details stay private while expected validation messages survive', () => {
  const error = { response: { status: 503, data: { message: 'internal details' } } };
  expect(apiError(error)).not.toContain('internal details');
  error.response.data.code = 'DATABASE_UNAVAILABLE';
  expect(apiError(error)).toMatch(/reach the database/);
  expect(apiError(error)).not.toContain('internal details');
  expect(apiError({ response: { status: 409, data: { message: 'Category already exists' } } })).toBe(
    'Category already exists',
  );
  expect(apiError({ code: 'ECONNABORTED' })).toMatch(/timed out/);
});
