import { AppError } from "../lib/app-error.js";

export function createModuleService(moduleRepository, courseRepository) {
  async function getRequiredModule(id) {
    const record = await moduleRepository.findById(id);
    if (!record)
      throw new AppError(404, "MODULE_NOT_FOUND", "Module not found.");
    return record;
  }
  async function confirmCourseExists(id) {
    if (!(await courseRepository.findById(id)))
      throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
  }
  return {
    async listByCourse(courseId) {
      await confirmCourseExists(courseId);
      return moduleRepository.findByCourse(courseId);
    },
    async create(courseId, data) {
      await confirmCourseExists(courseId);
      return getRequiredModule(await moduleRepository.create(courseId, data));
    },
    getById: getRequiredModule,
    async update(id, data) {
      await getRequiredModule(id);
      await moduleRepository.update(id, data);
      return getRequiredModule(id);
    },
    async remove(id) {
      await getRequiredModule(id);
      if (await moduleRepository.hasAssignments(id)) {
        throw new AppError(
          409,
          "MODULE_HAS_ASSIGNMENTS",
          "Modules with staff assignments cannot be deleted.",
        );
      }
      await moduleRepository.remove(id);
    },
  };
}
