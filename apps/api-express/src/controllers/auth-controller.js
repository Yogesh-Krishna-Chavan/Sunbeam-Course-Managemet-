import { sendSuccess } from "../lib/response.js";
import { validateLogin } from "../validators/auth-validator.js";

export function createAuthController(service) {
  return {
    async login(req, res, next) {
      try {
        sendSuccess(res, 200, await service.login(validateLogin(req.body)));
      } catch (error) {
        next(error);
      }
    },
    logout(_req, res) {
      res.status(204).send();
    },
    async me(req, res, next) {
      try {
        sendSuccess(res, 200, await service.me(req.auth.userId));
      } catch (error) {
        next(error);
      }
    },
  };
}
