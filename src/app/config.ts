// Vercel Postgres injects POSTGRES_* variables in production; local
// development uses the DB_* variables from .env instead.
const env = {
  // Without any database settings the app serves its built-in data instead.
  HAS_DATABASE: Boolean(
    process.env.POSTGRES_URL ||
      process.env.POSTGRES_HOST ||
      process.env.DB_HOSTNAME ||
      process.env.DB_DATABASE
  ),
  DB: {
    DB_DIALECT: "postgres",
    DB_DATABASE: process.env.POSTGRES_DATABASE ?? process.env.DB_DATABASE ?? "",
    DB_HOSTNAME: process.env.POSTGRES_HOST ?? process.env.DB_HOSTNAME ?? "",
    DB_USERNAME: process.env.POSTGRES_USER ?? process.env.DB_USERNAME ?? "",
    DB_PASSWORD: process.env.POSTGRES_PASSWORD ?? process.env.DB_PASSWORD ?? "",
    DB_PORT: process.env.DB_PORT ?? "5432",
    DB_POOL_MAX: process.env.DB_POOL_MAX ?? "10",
    // Local Postgres (Docker/Homebrew) doesn't support SSL; only require
    // it in production, where it's mandatory.
    ssl: process.env.NODE_ENV === "production",
  },
};

export default env;
