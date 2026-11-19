import bcrypt from "bcrypt";
import { AppError } from "../lib/app-error.js";

function mapStaff(row) {
  return {
    id: String(row.id),
    userId: String(row.userId),
    employeeCode: row.employeeCode,
    firstName: row.firstName,
    lastName: row.lastName,
    email: row.email,
    phone: row.phone,
    designation: row.designation,
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function createStaffService({
  repository,
  passwordHasher = bcrypt,
  bcryptRounds,
}) {
  // Shared guard: services return business errors, never raw database null values.
  async function getRequired(staffId, executor) {
    const staff = await repository.findById(staffId, executor);
    if (!staff)
      throw new AppError(404, "STAFF_NOT_FOUND", "Staff member not found.");
    return staff;
  }

  return {
    async create(input) {
      // Password hashing happens before the database transaction. Plain passwords
      // are never passed to the repository or written to the users table.
      const passwordHash = await passwordHasher.hash(
        input.password,
        bcryptRounds,
      );
      return repository.inTransaction(async (connection) => {
        const role = await repository.findStaffRole(connection);
        if (!role)
          throw new AppError(
            500,
            "ROLE_CONFIGURATION_ERROR",
            "STAFF role is not configured.",
          );
        const userId = await repository.createUser(connection, {
          roleId: role.id,
          email: input.email,
          passwordHash,
        });
        const staffId = await repository.createStaff(connection, {
          ...input,
          userId,
        });
        return mapStaff(await getRequired(staffId, connection));
      });
    },

    async list(query) {
      const { rows, total } = await repository.list(query);
      return {
        data: rows.map(mapStaff),
        meta: {
          page: query.page,
          pageSize: query.pageSize,
          total,
          totalPages: Math.ceil(total / query.pageSize),
        },
      };
    },

    async getById(staffId) {
      return mapStaff(await getRequired(staffId));
    },

    async update(staffId, input) {
      return repository.inTransaction(async (connection) => {
        const current = await getRequired(staffId, connection);
        const passwordHash =
          input.password === undefined
            ? undefined
            : await passwordHasher.hash(input.password, bcryptRounds);
        await repository.updateUser(connection, current.userId, {
          email: input.email,
          passwordHash,
        });
        await repository.updateStaff(connection, staffId, input);
        // Keep the login account and staff profile active state in sync.
        if (input.isActive !== undefined)
          await repository.setActive(connection, staffId, input.isActive);
        return mapStaff(await getRequired(staffId, connection));
      });
    },

    async remove(staffId) {
      return repository.inTransaction(async (connection) => {
        const current = await getRequired(staffId, connection);
        if (await repository.hasRelatedWork(connection, staffId)) {
          throw new AppError(
            409,
            "STAFF_HAS_RELATED_WORK",
            "Staff with assignments or daily logs cannot be deleted.",
          );
        }
        await repository.deleteStaffAndUser(connection, staffId, current.userId);
      });
    },
  };
}
