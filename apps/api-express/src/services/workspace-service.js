import { AppError } from "../lib/app-error.js";
export function createWorkspaceService(repository) {
  async function staffId(userId) {
    const id = await repository.findStaffId(userId);
    if (!id)
      throw new AppError(
        403,
        "STAFF_PROFILE_REQUIRED",
        "An active staff profile is required.",
      );
    return id;
  }
  return {
    async dashboard(userId) {
      return repository.dashboard(await staffId(userId));
    },
    async assignments(userId) {
      return repository.assignments(await staffId(userId));
    },
    async schedules(userId) {
      return repository.schedules(await staffId(userId));
    },
    async today(userId) {
      return repository.today(await staffId(userId));
    },
  };
}
