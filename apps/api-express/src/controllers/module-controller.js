import { sendSuccess } from "../lib/response.js";
import {
  validateModuleBody,
  validateModuleId,
} from "../validators/module-validator.js";
import { validateCourseId } from "../validators/course-validator.js";

export function createModuleController(service) {
  return {
    async list(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.listByCourse(validateCourseId(req.params.courseId)),
        );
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
            validateCourseId(req.params.courseId),
            validateModuleBody(req.body, true),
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
          await service.getById(validateModuleId(req.params.moduleId)),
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
            validateModuleId(req.params.moduleId),
            validateModuleBody(req.body),
          ),
        );
      } catch (error) {
        next(error);
      }
    },
    async remove(req, res, next) {
      try {
        await service.remove(validateModuleId(req.params.moduleId));
        res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  };
}
