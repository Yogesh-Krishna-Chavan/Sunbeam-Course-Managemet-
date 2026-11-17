import assert from 'node:assert/strict';
import test from 'node:test';
import { AppError } from '../src/lib/app-error.js';
import { createStaffService } from '../src/services/staff-service.js';

function row(overrides = {}) {
  return { id: 7, userId: 5, employeeCode: 'SUN-001', firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.test', phone: null, designation: null, isActive: 1, createdAt: '2026-01-01', updatedAt: '2026-01-01', ...overrides };
}

test('create hashes password and creates user/staff in one transaction', async () => {
  const calls = [];
  const repository = {
    inTransaction: async (work) => work('tx'), findStaffRole: async () => ({ id: 2 }),
    createUser: async (_tx, values) => { calls.push(values); return 5; },
    createStaff: async (_tx, values) => { calls.push(values); return 7; },
    findById: async () => row()
  };
  const service = createStaffService({ repository, passwordHasher: { hash: async (value, rounds) => `hash:${rounds}:${value}` }, bcryptRounds: 12 });
  const result = await service.create({ email: 'ada@example.test', password: 'long-password-123', employeeCode: 'SUN-001', firstName: 'Ada', lastName: 'Lovelace' });
  assert.equal(calls[0].passwordHash, 'hash:12:long-password-123');
  assert.equal(calls[1].userId, 5);
  assert.equal(result.id, '7');
});

test('list returns contract pagination metadata', async () => {
  const repository = { list: async () => ({ rows: [row()], total: 21 }) };
  const service = createStaffService({ repository, bcryptRounds: 12 });
  const result = await service.list({ page: 2, pageSize: 10 });
  assert.equal(result.meta.totalPages, 3);
  assert.equal(result.data[0].id, '7');
});

test('missing staff produces a contract-ready 404 error', async () => {
  const repository = { findById: async () => null };
  const service = createStaffService({ repository, bcryptRounds: 12 });
  await assert.rejects(service.getById(99), (error) => error instanceof AppError && error.status === 404 && error.code === 'STAFF_NOT_FOUND');
});
