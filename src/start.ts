import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { withNoCacheHeaders } from "./lib/cache-headers";
import { renderErrorPage } from "./lib/error-page";
import { supabase } from "@/integrations/supabase/client";

const safeAttachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  if (typeof window === "undefined") {
    return next();
  }
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    return next();
  }
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const noCacheAdminMiddleware = createMiddleware().server(async ({ pathname, next }) => {
  const result = await next();
  return {
    ...result,
    response: withNoCacheHeaders(result.response, pathname),
  };
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// requestMiddleware runs on every request; functionMiddleware only on server functions, where
// client sendContext is unvalidated input. Append to these arrays, never replace them.
export const startInstance = createStart(() => ({
  functionMiddleware: [safeAttachSupabaseAuth],
  requestMiddleware: [errorMiddleware, noCacheAdminMiddleware, csrfMiddleware],
}));
