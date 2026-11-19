import { AppError } from "../lib/app-error.js";

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return next(
        new AppError(
          403,
          "FORBIDDEN",
          "You are not authorized to perform this action.",
        ),
      );
    }
    return next();
  };
}
