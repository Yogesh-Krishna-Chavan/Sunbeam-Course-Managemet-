import { AppError } from '../lib/app-error.js';

export function createCourseService(repository) {
  async function required(id) { const course = await repository.findById(id); if (!course) throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found.'); return course; }
  return { create: async data => { const id = await repository.create(data); return required(id); }, list: async query => { const result = await repository.list(query); return { data: result.rows, meta: { ...query, total: result.total, totalPages: Math.ceil(result.total / query.pageSize) } }; }, getById: required, update: async (id, data) => { await required(id); await repository.update(id, data); return required(id); }, archive: async id => { if (!await repository.archive(id)) throw new AppError(404, 'COURSE_NOT_FOUND', 'Course not found.'); } };
}
