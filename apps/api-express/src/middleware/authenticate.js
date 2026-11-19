import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../lib/app-error.js";

export function authenticate(req, _res, next) {
  const header = req.get("authorization");
  if (!header?.startsWith("Bearer ")) {
    return next(
      new AppError(
        401,
        "AUTHENTICATION_REQUIRED",
        "A bearer token is required.",
      ),
    );
  }

  try {
    const token = header.slice("Bearer ".length);
    const claims = jwt.verify(token, env.jwtSecret, {
      issuer: env.jwtIssuer,
      audience: env.jwtAudience,
    });
    if (!claims.sub || !claims.role) {
      throw new AppError(401, "INVALID_TOKEN", "Token claims are incomplete.");
    }
    req.auth = { userId: String(claims.sub), role: claims.role };
    return next();
  } catch (error) {
    return next(
      error instanceof AppError
        ? error
        : new AppError(
            401,
            "INVALID_TOKEN",
            "The access token is invalid or expired.",
          ),
    );
  }
}
