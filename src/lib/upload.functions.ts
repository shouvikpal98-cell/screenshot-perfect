import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** Admin-only image upload. Returns the address the picture is served from. */
export const uploadImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => {
    if (!(input instanceof FormData)) throw new Error("Expected a file upload");
    const file = input.get("file");
    if (!(file instanceof File)) throw new Error("No file was provided");
    if (!EXTENSIONS[file.type]) throw new Error("Please upload a JPG, PNG, WebP or AVIF image");
    if (file.size > MAX_BYTES) throw new Error("Images must be 5 MB or smaller");
    return { file };
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !isAdmin) throw new Error("Only store admins can upload images");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const path = `uploads/${crypto.randomUUID()}.${EXTENSIONS[data.file.type] ?? "jpg"}`;
    const { error } = await supabaseAdmin.storage
      .from("product-images")
      .upload(path, await data.file.arrayBuffer(), { contentType: data.file.type, cacheControl: "31536000" });
    if (error) {
      console.error("Image upload failed", error);
      throw new Error("The image could not be saved. Please try again.");
    }
    return { url: `/api/public/media/${path}` };
  });
