import assert from 'node:assert/strict';
import test from 'node:test';
import { AppError } from '../src/lib/app-error.js';
import { validateCreateStaff, validateListQuery, validateUpdateStaff } from '../src/validators/staff-validator.js';

const validStaff = {
  email: 'Ada.Lovelace@Sunbeam.test', password: 'correct-horse-battery-staple', employeeCode: 'SUN-001',
  firstName: 'Ada', lastName: 'Lovelace', phone: '+91 99999 99999', designation: 'Instructor'
};

test('create validator normalizes acceptable staff input', () => {
  const actual = validateCreateStaff(validStaff);
  assert.equal(actual.email, 'ada.lovelace@sunbeam.test');
  assert.equal(actual.firstName, 'Ada');
});

test('create validator rejects weak password and unknown fields', () => {
  assert.throws(() => validateCreateStaff({ ...validStaff, password: 'short', role: 'ADMIN' }), (error) => {
    assert(error instanceof AppError);
    assert.equal(error.status, 422);
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.details.length, 2);
    return true;
  });
});

test('update validator accepts nullable optional fields but requires a change', () => {
  assert.deepEqual(validateUpdateStaff({ phone: null }), { phone: null });
  assert.throws(() => validateUpdateStaff({}), { code: 'VALIDATION_ERROR' });
});

test('list and update validators constrain inputs', () => {
  assert.deepEqual(validateListQuery({ page: '2', pageSize: '10', search: 'Ada', isActive: 'false' }),
    { page: 2, pageSize: 10, search: 'Ada', isActive: false });
  assert.deepEqual(validateUpdateStaff({ isActive: true }), { isActive: true });
  assert.throws(() => validateListQuery({ pageSize: '1000' }), { code: 'VALIDATION_ERROR' });
  assert.throws(() => validateUpdateStaff({ isActive: 'yes' }), { code: 'VALIDATION_ERROR' });
});
