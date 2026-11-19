import { sendSuccess } from "../lib/response.js";
import {
  validateCourseBody,
  validateCourseId,
} from "../validators/course-validator.js";

function listQuery(query) {
  return {
    page: Math.max(1, Number(query.page) || 1),
    pageSize: Math.min(100, Math.max(1, Number(query.pageSize) || 20)),
    search: query.search?.trim(),
    status: query.status,
  };
}

export function createCourseController(service) {
  return {
    async list(req, res, next) {
      try {
        const result = await service.list(listQuery(req.query));
        sendSuccess(res, 200, result.data, result.meta);
      } catch (error) {
        next(error);
      }
    },
    async create(req, res, next) {
      try {
        sendSuccess(
          res,
          201,
          await service.create(
            validateCourseBody(req.body, { creating: true }),
          ),
        );
      } catch (error) {
        next(error);
      }
    },
    async get(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.getById(validateCourseId(req.params.courseId)),
        );
      } catch (error) {
        next(error);
      }
    },
    async update(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.update(
            validateCourseId(req.params.courseId),
            validateCourseBody(req.body),
          ),
        );
      } catch (error) {
        next(error);
      }
    },
    async remove(req, res, next) {
      try {
        await service.remove(validateCourseId(req.params.courseId));
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  };
}
