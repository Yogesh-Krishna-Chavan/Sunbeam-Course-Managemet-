import "dotenv/config";

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const bcryptRounds = Number.parseInt(process.env.BCRYPT_ROUNDS ?? "12", 10);
if (!Number.isInteger(bcryptRounds) || bcryptRounds < 10 || bcryptRounds > 15) {
  throw new Error("BCRYPT_ROUNDS must be an integer between 10 and 15.");
}

export const env = Object.freeze({
  port: Number.parseInt(process.env.PORT ?? "3000", 10),
  nodeEnv: process.env.NODE_ENV ?? "development",
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  jwtIssuer: required("JWT_ISSUER"),
  jwtAudience: required("JWT_AUDIENCE"),
  bcryptRounds,
  accessTokenTtlSeconds: Number.parseInt(
    process.env.ACCESS_TOKEN_TTL_SECONDS ?? "900",
    10,
  ),
  refreshTokenTtlDays: Number.parseInt(
    process.env.REFRESH_TOKEN_TTL_DAYS ?? "7",
    10,
  ),
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
});
