import { AppError } from "../lib/app-error.js";
const required = async (repository, method, id, code, message) => {
  const item = await repository[method](id);
  if (!item) throw new AppError(404, code, message);
  return item;
};
export function createAssignmentService(repository) {
  return {
    async listAssignments(query) {
      return repository.listAssignments(query);
    },
    async createAssignment(data) {
      return required(
        repository,
        "findAssignment",
        await repository.createAssignment(data),
        "ASSIGNMENT_NOT_FOUND",
        "Assignment not found.",
      );
    },
    async getAssignment(id) {
      return required(
        repository,
        "findAssignment",
        id,
        "ASSIGNMENT_NOT_FOUND",
        "Assignment not found.",
      );
    },
    async updateAssignment(id, data) {
      await this.getAssignment(id);
      await repository.updateAssignment(id, data);
      return this.getAssignment(id);
    },
    async removeAssignment(id) {
      await this.getAssignment(id);
      if (await repository.hasSchedules(id)) {
        throw new AppError(
          409,
          "ASSIGNMENT_HAS_SCHEDULES",
          "Assignments with schedules cannot be deleted.",
        );
      }
      await repository.removeAssignment(id);
    },
    async listSchedules(query) {
      return repository.listSchedules(query);
    },
    async createSchedule(data) {
      await this.getAssignment(data.assignmentId);
      return required(
        repository,
        "findSchedule",
        await repository.createSchedule(data),
        "SCHEDULE_NOT_FOUND",
        "Schedule not found.",
      );
    },
    async getSchedule(id) {
      return required(
        repository,
        "findSchedule",
        id,
        "SCHEDULE_NOT_FOUND",
        "Schedule not found.",
      );
    },
    async updateSchedule(id, data) {
      await this.getSchedule(id);
      await repository.updateSchedule(id, data);
      return this.getSchedule(id);
    },
    async cancelSchedule(id) {
      if (!(await repository.cancelSchedule(id)))
        throw new AppError(404, "SCHEDULE_NOT_FOUND", "Schedule not found.");
    },
  };
}
