import { AppError } from "../lib/app-error.js";
export function createDailyLogService(repo) {
  // Resolve the profile from the authenticated account. This prevents staff
  // from providing another staff member's ID in the request body.
  async function staff(user) {
    const id = await repo.staffId(user);
    if (!id)
      throw new AppError(
        403,
        "STAFF_PROFILE_REQUIRED",
        "An active staff profile is required.",
      );
    return id;
  }
  async function get(id) {
    const x = await repo.find(id);
    if (!x)
      throw new AppError(404, "DAILY_LOG_NOT_FOUND", "Daily log not found.");
    return x;
  }
  async function own(id, auth) {
    // Administrators may review any log; staff may operate only on their own.
    const x = await get(id);
    if (
      auth.role !== "ADMIN" &&
      String(x.staffId) !== String(await staff(auth.userId))
    )
      throw new AppError(
        403,
        "FORBIDDEN",
        "You are not authorized to perform this action.",
      );
    return x;
  }
  return {
    async list(auth, status) {
      return repo.list(
        auth.role === "ADMIN" ? null : await staff(auth.userId),
        status,
      );
    },
    async create(auth, b) {
      if (
        !b?.scheduleId ||
        !b?.workDate ||
        !Number(b.actualHours) ||
        !b.workDescription
      )
        throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
      return get(
        await repo.create({ ...b, staffId: await staff(auth.userId) }),
      );
    },
    async get(id, auth) {
      return own(id, auth);
    },
    async update(id, auth, b) {
      const x = await own(id, auth);
      if (!["DRAFT", "REJECTED"].includes(x.status))
        throw new AppError(
          409,
          "LOG_NOT_EDITABLE",
          "Only draft or rejected logs can be edited.",
        );
      if (!Object.keys(b || {}).length)
        throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
      await repo.update(id, b);
      return get(id);
    },
    async remove(id, auth) {
      const x = await own(id, auth);
      if (!["DRAFT", "REJECTED"].includes(x.status))
        throw new AppError(
          409,
          "LOG_NOT_EDITABLE",
          "Only draft or rejected logs can be deleted.",
        );
      await repo.remove(id);
    },
    async submit(id, auth, resubmit) {
      // A rejected log is intentionally resubmitted through its own endpoint.
      const x = await own(id, auth);
      if (x.status !== (resubmit ? "REJECTED" : "DRAFT"))
        throw new AppError(
          409,
          "INVALID_LOG_STATUS",
          "Daily log cannot be submitted in its current status.",
        );
      await repo.submit(id);
      return get(id);
    },
    async review(id, auth, decision, remark) {
      // A review creates an audit row in log_approvals through the repository.
      if (auth.role !== "ADMIN")
        throw new AppError(
          403,
          "FORBIDDEN",
          "You are not authorized to perform this action.",
        );
      const x = await get(id);
      if (x.status !== "SUBMITTED")
        throw new AppError(
          409,
          "INVALID_LOG_STATUS",
          "Only submitted logs can be reviewed.",
        );
      if (decision === "REJECTED" && !remark?.trim())
        throw new AppError(422, "VALIDATION_ERROR", "Invalid request.");
      await repo.review(id, auth.userId, decision, remark?.trim());
      return get(id);
    },
  };
}
