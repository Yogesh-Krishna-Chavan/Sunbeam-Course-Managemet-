import { sendSuccess } from "../lib/response.js";
export function createAssignmentController(service) {
  return {
    async listAssignments(req, res, next) {
      try {
        sendSuccess(res, 200, await service.listAssignments(req.query));
      } catch (e) {
        next(e);
      }
    },
    async createAssignment(req, res, next) {
      try {
        sendSuccess(res, 201, await service.createAssignment(req.body));
      } catch (e) {
        next(e);
      }
    },
    async getAssignment(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.getAssignment(req.params.assignmentId),
        );
      } catch (e) {
        next(e);
      }
    },
    async updateAssignment(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.updateAssignment(req.params.assignmentId, req.body),
        );
      } catch (e) {
        next(e);
      }
    },
    async removeAssignment(req, res, next) {
      try {
        await service.removeAssignment(req.params.assignmentId);
        res.status(204).end();
      } catch (e) {
        next(e);
      }
    },
    async listSchedules(req, res, next) {
      try {
        sendSuccess(res, 200, await service.listSchedules(req.query));
      } catch (e) {
        next(e);
      }
    },
    async createSchedule(req, res, next) {
      try {
        sendSuccess(res, 201, await service.createSchedule(req.body));
      } catch (e) {
        next(e);
      }
    },
    async getSchedule(req, res, next) {
      try {
        sendSuccess(res, 200, await service.getSchedule(req.params.scheduleId));
      } catch (e) {
        next(e);
      }
    },
    async updateSchedule(req, res, next) {
      try {
        sendSuccess(
          res,
          200,
          await service.updateSchedule(req.params.scheduleId, req.body),
        );
      } catch (e) {
        next(e);
      }
    },
    async cancelSchedule(req, res, next) {
      try {
        await service.cancelSchedule(req.params.scheduleId);
        res.status(204).end();
      } catch (e) {
        next(e);
      }
    },
  };
}
