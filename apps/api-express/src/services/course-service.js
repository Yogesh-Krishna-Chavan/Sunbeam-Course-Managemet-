import { AppError } from "../lib/app-error.js";

export function createCourseService(repository) {
  async function getRequired(id) {
    const course = await repository.findById(id);
    if (!course)
      throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
    return course;
  }
  return {
    async create(data) {
      return getRequired(await repository.create(data));
    },
    async list(query) {
      const { rows, total } = await repository.list(query);
      return {
        data: rows,
        meta: {
          ...query,
          total,
          totalPages: Math.ceil(total / query.pageSize),
        },
      };
    },
    getById: getRequired,
    async update(id, data) {
      await getRequired(id);
      await repository.update(id, data);
      return getRequired(id);
    },
    async remove(id) {
      await getRequired(id);
      if (await repository.hasRelatedRecords(id)) {
        throw new AppError(
          409,
          "COURSE_HAS_RELATED_RECORDS",
          "Courses with modules or staff assignments cannot be deleted.",
        );
      }
      await repository.remove(id);
    },
  };
}
