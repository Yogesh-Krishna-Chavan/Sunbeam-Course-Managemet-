import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../lib/app-error.js";

export function createAuthService(repository, config) {
  function createAccessToken(user) {
    return jwt.sign({ role: user.role }, config.jwtSecret, {
      subject: String(user.id),
      issuer: config.jwtIssuer,
      audience: config.jwtAudience,
      expiresIn: config.accessTokenTtlSeconds,
    });
  }
  return {
    async login(credentials) {
      const user = await repository.findActiveUserByEmail(credentials.email);
      if (
        !user ||
        !(await bcrypt.compare(credentials.password, user.password_hash))
      ) {
        throw new AppError(
          401,
          "INVALID_CREDENTIALS",
          "Email or password is incorrect.",
        );
      }
      await repository.updateLastLogin(user.id);
      return {
        accessToken: createAccessToken(user),
        tokenType: "Bearer",
        expiresIn: config.accessTokenTtlSeconds,
      };
    },
    async me(userId) {
      const user = await repository.findUserProfile(userId);
      if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
      return {
        ...user,
        id: String(user.id),
        staffId: user.staffId ? String(user.staffId) : null,
      };
    },
  };
}
