import { createClient } from "@supabase/supabase-js";
import { env } from "~/env";

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const supabaseAdmin = supabaseUrl && serviceKey
  ? createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

export const BUCKET_NAME = "dish-images";

export async function deleteDishImage(imageUrl: string): Promise<void> {
  if (!supabaseAdmin) {
    console.warn("Supabase admin client not configured, skipping image deletion");
    return;
  }

  try {
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split("/");
    const filePath = pathParts[pathParts.length - 1];

    if (!filePath) return;

    const { error } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .remove([filePath]);

    if (error) {
      console.error("Failed to delete image:", error);
    }
  } catch (error) {
    console.error("Failed to parse image URL:", error);
  }
}

