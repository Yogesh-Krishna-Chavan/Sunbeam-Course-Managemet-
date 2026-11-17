import { sendSuccess } from '../lib/response.js';
import { validateCreateStaff, validateId, validateListQuery, validateUpdateStaff } from '../validators/staff-validator.js';

export function createStaffController(service) {
  return {
    create: async (req, res, next) => { try { sendSuccess(res, 201, await service.create(validateCreateStaff(req.body))); } catch (error) { next(error); } },
    list: async (req, res, next) => { try { const result = await service.list(validateListQuery(req.query)); sendSuccess(res, 200, result.data, result.meta); } catch (error) { next(error); } },
    getById: async (req, res, next) => { try { sendSuccess(res, 200, await service.getById(validateId(req.params.staffId))); } catch (error) { next(error); } },
    update: async (req, res, next) => { try { sendSuccess(res, 200, await service.update(validateId(req.params.staffId), validateUpdateStaff(req.body))); } catch (error) { next(error); } }
  };
}
