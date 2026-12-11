import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { extractErrorMessage } from "@/lib/errors";
import { CATALOG_V2_SETTINGS_KEY } from "@/lib/pricing";
import {
  TESTIMONIALS_SETTINGS_KEY,
  normalizeTestimonials,
  testimonialInputSchema,
} from "@/lib/testimonials";
import { COVER_ART_SETTINGS_KEY, coverArtInputSchema, normalizeCoverArt } from "@/lib/cover-art";

const serviceRowSchema = z.object({
  key: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(200),
  inquiry_service: z.string().trim().min(1).max(200),
  summary: z.string().trim().max(2000),
  minimum_charge: z.number().min(0).nullable(),
  position: z.number().int().min(0).max(1000),
});

const syncPricingSchema = z.object({
  serviceRows: z.array(serviceRowSchema).min(1).max(50),
  configJson: z.string().min(2).max(100_000),
});

const saveServiceSchema = z.object({
  serviceRow: serviceRowSchema,
  configJson: z.string().min(2).max(100_000),
});

const saveTestimonialsSchema = z.object({
  reviews: z.array(
    testimonialInputSchema.extend({
      id: z.string().trim().min(1).max(80),
      position: z.number().int().min(0).max(1000).optional(),
    }),
  ),
});

const saveCoverArtSchema = z.object({
  items: z
    .array(
      coverArtInputSchema.extend({
        id: z.string().trim().min(1).max(80),
        position: z.number().int().min(0).max(1000).optional(),
      }),
    )
    .max(100),
});

function createUserClient(token: string) {
  const viteEnv = import.meta.env as {
    VITE_SUPABASE_URL?: string;
    VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  };
  const url = process.env["SUPABASE_URL"] || viteEnv.VITE_SUPABASE_URL;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || viteEnv.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase URL or publishable key is missing on this server.");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: key,
      },
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((v, k) => headers.set(k, v));
        }
        headers.set("Authorization", `Bearer ${token}`);
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function requireVerifiedAdmin() {
  const request = getRequest();
  const authHeader = request?.headers?.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    throw new Error("Session expired or missing. Please sign out and sign back into /admin.");
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token || token.split(".").length !== 3) {
    throw new Error("Invalid session token. Please sign back into /admin.");
  }

  const userClient = createUserClient(token);
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData?.user) {
    throw new Error("Authentication failed. Please sign back into /admin.");
  }

  const { data: isAdmin, error: roleError } = await userClient.rpc("has_role", {
    _user_id: userData.user.id,
    _role: "admin",
  });
  if (roleError) {
    throw new Error(extractErrorMessage(roleError, "Could not verify admin role."));
  }
  if (!isAdmin) {
    throw new Error("Forbidden: This account does not have studio admin permissions.");
  }

  return userClient;
}

async function getAdminWriteClient(
  userClient: ReturnType<typeof createUserClient>,
): Promise<{ client: ReturnType<typeof createUserClient>; hasServiceRole: boolean }> {
  const viteEnv = import.meta.env as { VITE_SUPABASE_URL?: string };
  const hasServiceRole = Boolean(
    (process.env["SUPABASE_URL"] || viteEnv.VITE_SUPABASE_URL) &&
    process.env["SUPABASE_SERVICE_ROLE_KEY"],
  );
  if (!hasServiceRole) {
    return { client: userClient, hasServiceRole: false };
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return {
    client: supabaseAdmin as unknown as ReturnType<typeof createUserClient>,
    hasServiceRole: true,
  };
}

export const syncPricingCatalog = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => syncPricingSchema.parse(input))
  .handler(async ({ data }) => {
    const userClient = await requireVerifiedAdmin();
    const { client, hasServiceRole } = await getAdminWriteClient(userClient);
    const nowIso = new Date().toISOString();

    if (hasServiceRole) {
      const results = await Promise.all([
        ...data.serviceRows.map((row) =>
          client.from("pricing_services").upsert(
            {
              key: row.key,
              name: row.name,
              inquiry_service: row.inquiry_service,
              summary: row.summary,
              minimum_charge: row.minimum_charge,
              position: row.position,
              updated_at: nowIso,
            },
            { onConflict: "key" },
          ),
        ),
        client.from("pricing_settings").upsert(
          {
            key: CATALOG_V2_SETTINGS_KEY,
            value: data.configJson,
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
      ]);

      const failed = results.find((r) => r.error);
      if (failed?.error) {
        throw new Error(extractErrorMessage(failed.error, "Failed to sync catalog to database."));
      }
      return { ok: true as const };
    }

    // Fallback when SUPABASE_SERVICE_ROLE_KEY is absent on an external host:
    // authenticated admins have GRANT UPDATE on existing rows in pricing_services.
    const updates = await Promise.all(
      data.serviceRows.map((row) =>
        userClient
          .from("pricing_services")
          .update({
            name: row.name,
            summary: row.summary,
            minimum_charge: row.minimum_charge,
            updated_at: nowIso,
          })
          .eq("key", row.key),
      ),
    );
    const failedUpdate = updates.find((r) => r.error);
    if (failedUpdate?.error) {
      throw new Error(
        extractErrorMessage(failedUpdate.error, "Failed to update pricing_services."),
      );
    }

    const { data: existingSetting } = await userClient
      .from("pricing_settings")
      .select("key")
      .eq("key", CATALOG_V2_SETTINGS_KEY)
      .maybeSingle();

    if (existingSetting) {
      const { error: settingsErr } = await userClient
        .from("pricing_settings")
        .update({ value: data.configJson, updated_at: nowIso })
        .eq("key", CATALOG_V2_SETTINGS_KEY);
      if (settingsErr) {
        throw new Error(extractErrorMessage(settingsErr, "Failed to update catalog settings."));
      }
      return { ok: true as const };
    }

    throw new Error(
      "Service prices updated, but creating catalog_v2_config requires SUPABASE_SERVICE_ROLE_KEY on the server (authenticated browser users do not have INSERT permission on pricing_settings).",
    );
  });

export const savePricingService = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => saveServiceSchema.parse(input))
  .handler(async ({ data }) => {
    const userClient = await requireVerifiedAdmin();
    const { client, hasServiceRole } = await getAdminWriteClient(userClient);
    const nowIso = new Date().toISOString();
    const row = data.serviceRow;

    if (hasServiceRole) {
      const [svcRes, setRes] = await Promise.all([
        client.from("pricing_services").upsert(
          {
            key: row.key,
            name: row.name,
            inquiry_service: row.inquiry_service,
            summary: row.summary,
            minimum_charge: row.minimum_charge,
            position: row.position,
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
        client.from("pricing_settings").upsert(
          {
            key: CATALOG_V2_SETTINGS_KEY,
            value: data.configJson,
            updated_at: nowIso,
          },
          { onConflict: "key" },
        ),
      ]);
      if (svcRes.error) {
        throw new Error(extractErrorMessage(svcRes.error, "Failed to save service rate."));
      }
      if (setRes.error) {
        throw new Error(extractErrorMessage(setRes.error, "Failed to save service metadata."));
      }
      return { ok: true as const };
    }

    const svcRes = await userClient
      .from("pricing_services")
      .update({
        name: row.name,
        summary: row.summary,
        minimum_charge: row.minimum_charge,
        updated_at: nowIso,
      })
      .eq("key", row.key);
    if (svcRes.error) {
      throw new Error(extractErrorMessage(svcRes.error, "Failed to save service rate."));
    }

    const { data: existingSetting } = await userClient
      .from("pricing_settings")
      .select("key")
      .eq("key", CATALOG_V2_SETTINGS_KEY)
      .maybeSingle();

    if (existingSetting) {
      const setRes = await userClient
        .from("pricing_settings")
        .update({ value: data.configJson, updated_at: nowIso })
        .eq("key", CATALOG_V2_SETTINGS_KEY);
      if (setRes.error) {
        throw new Error(extractErrorMessage(setRes.error, "Failed to save service metadata."));
      }
      return { ok: true as const };
    }

    throw new Error(
      "Service rate updated, but saving pricing model/visibility metadata requires SUPABASE_SERVICE_ROLE_KEY on the server.",
    );
  });

export const saveTestimonials = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => saveTestimonialsSchema.parse(input))
  .handler(async ({ data }) => {
    const userClient = await requireVerifiedAdmin();
    const { client, hasServiceRole } = await getAdminWriteClient(userClient);
    const nowIso = new Date().toISOString();
    const normalized = normalizeTestimonials(data.reviews);
    const serialized = JSON.stringify(normalized);

    if (hasServiceRole) {
      const { error } = await client.from("pricing_settings").upsert(
        {
          key: TESTIMONIALS_SETTINGS_KEY,
          value: serialized,
          updated_at: nowIso,
        },
        { onConflict: "key" },
      );
      if (error) {
        throw new Error(extractErrorMessage(error, "Failed to save client reviews."));
      }
      return { ok: true as const, reviews: normalized };
    }

    const { data: existingSetting } = await userClient
      .from("pricing_settings")
      .select("key")
      .eq("key", TESTIMONIALS_SETTINGS_KEY)
      .maybeSingle();

    if (existingSetting) {
      const { error } = await userClient
        .from("pricing_settings")
        .update({ value: serialized, updated_at: nowIso })
        .eq("key", TESTIMONIALS_SETTINGS_KEY);
      if (error) {
        throw new Error(extractErrorMessage(error, "Failed to update client reviews."));
      }
      return { ok: true as const, reviews: normalized };
    }

    throw new Error(
      "Saving new client reviews requires SUPABASE_SERVICE_ROLE_KEY on the server (authenticated browser users do not have INSERT permission on pricing_settings).",
    );
  });

export const saveCoverArt = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => saveCoverArtSchema.parse(input))
  .handler(async ({ data }) => {
    const userClient = await requireVerifiedAdmin();
    const { client, hasServiceRole } = await getAdminWriteClient(userClient);
    const nowIso = new Date().toISOString();
    const normalized = normalizeCoverArt(data.items);
    const serialized = JSON.stringify(normalized);

    if (hasServiceRole) {
      const { error } = await client.from("pricing_settings").upsert(
        {
          key: COVER_ART_SETTINGS_KEY,
          value: serialized,
          updated_at: nowIso,
        },
        { onConflict: "key" },
      );
      if (error) {
        throw new Error(extractErrorMessage(error, "Failed to save Cover Art showcase."));
      }
      return { ok: true as const, items: normalized };
    }

    const { data: existingSetting } = await userClient
      .from("pricing_settings")
      .select("key")
      .eq("key", COVER_ART_SETTINGS_KEY)
      .maybeSingle();

    if (existingSetting) {
      const { error } = await userClient
        .from("pricing_settings")
        .update({ value: serialized, updated_at: nowIso })
        .eq("key", COVER_ART_SETTINGS_KEY);
      if (error) {
        throw new Error(extractErrorMessage(error, "Failed to update Cover Art showcase."));
      }
      return { ok: true as const, items: normalized };
    }

    throw new Error(
      "Saving Cover Art items requires SUPABASE_SERVICE_ROLE_KEY on the server (authenticated browser users do not have INSERT permission on pricing_settings).",
    );
  });
