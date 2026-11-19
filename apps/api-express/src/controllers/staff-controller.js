import { sendSuccess } from "../lib/response.js";
import {
  validateCreateStaff,
  validateId,
  validateListQuery,
  validateUpdateStaff,
} from "../validators/staff-validator.js";

export function createStaffController(service) {
  return {
    // Controller responsibility: validate HTTP input, call the service, send HTTP output.
    async create(req, res, next) {
      try {
        const staff = await service.create(validateCreateStaff(req.body));
        sendSuccess(res, 201, staff);
      } catch (error) {
        next(error);
      }
    },
    async list(req, res, next) {
      try {
        const result = await service.list(validateListQuery(req.query));
        sendSuccess(res, 200, result.data, result.meta);
      } catch (error) {
        next(error);
      }
    },
    async getById(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.getById(validateId(req.params.staffId)),
        );
      } catch (error) {
        next(error);
      }
    },
    async update(req, res, next) {
      try {
        const staffId = validateId(req.params.staffId);
        const staff = await service.update(
          staffId,
          validateUpdateStaff(req.body),
        );
        sendSuccess(res, 200, staff);
      } catch (error) {
        next(error);
      }
    },
    async remove(req, res, next) {
      try {
        await service.remove(validateId(req.params.staffId));
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  };
}
