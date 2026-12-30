type PgErrorLike = {
  code?: string;
  constraint_name?: string;
  constraint?: string;
  cause?: unknown;
};

export function getPgError(error: unknown): { code?: string; constraint?: string } | null {
  if (!error || typeof error !== "object") return null;

  const current = error as PgErrorLike;
  if (typeof current.code === "string") {
    return {
      code: current.code,
      constraint: current.constraint_name ?? current.constraint,
    };
  }

  if (current.cause) {
    return getPgError(current.cause);
  }

  return null;
}
