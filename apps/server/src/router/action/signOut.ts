import { deleteCookie } from "@orpc/server/helpers";
import { JWT_KEY } from "@packages/shared";

import { IS_PROD } from "../../common/env";
import { p } from "../../common/orpc";

export const signOut = p.auth.handler(({ context: { resHeaders } }) => {
  deleteCookie(resHeaders, JWT_KEY, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: IS_PROD,
  });
});
