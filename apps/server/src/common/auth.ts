import { getCookie } from "@orpc/server/helpers";
import { JWT_KEY } from "@packages/shared";
import jwt from "jsonwebtoken";

export function getUserIdFromHeaders(headers: Headers) {
  const token = getCookie(headers, JWT_KEY);
  const { JWT_SECRET } = process.env;

  if (!token || !JWT_SECRET) return undefined;

  try {
    const data = jwt.verify(token, JWT_SECRET) as { userId?: unknown };
    const userId = Number(data.userId);
    return Number.isSafeInteger(userId) && userId > 0 ? userId : undefined;
  } catch {
    return undefined;
  }
}
