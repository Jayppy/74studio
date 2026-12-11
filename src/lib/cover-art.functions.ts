import { createServerFn } from "@tanstack/react-start";
import { publicSupabase } from "@/lib/public-supabase";
import {
  COVER_ART_SETTINGS_KEY,
  INITIAL_COVER_ART,
  parseCoverArtSetting,
  type CoverArtItem,
} from "@/lib/cover-art";

export const listCoverArt = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ items: CoverArtItem[]; persisted: boolean }> => {
    try {
      const db = publicSupabase();
      const { data, error } = await db
        .from("pricing_settings")
        .select("value")
        .eq("key", COVER_ART_SETTINGS_KEY)
        .maybeSingle();

      if (error || !data?.value) {
        return { items: [...INITIAL_COVER_ART], persisted: false };
      }

      return { items: parseCoverArtSetting(data.value), persisted: true };
    } catch {
      return { items: [...INITIAL_COVER_ART], persisted: false };
    }
  },
);
