import { useServerFn } from "@tanstack/react-start";
import { Loader2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { uploadImage } from "@/lib/upload.functions";

/** Uploads one or more pictures and hands back the addresses they are served from. */
export function ImageUploadButton({ onUploaded, label = "Upload image", multiple = false }: { onUploaded: (urls: string[]) => void; label?: string; multiple?: boolean }) {
  const upload = useServerFn(uploadImage);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handle = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    const urls: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.append("file", file);
        const result = await upload({ data: form });
        urls.push(result.url);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The image could not be uploaded.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
      if (urls.length > 0) onUploaded(urls);
    }
  };

  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} className="sr-only" tabIndex={-1} onChange={(event) => void handle(event.target.files)} />
      <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <Loader2 className="animate-spin" /> : <Upload />} {busy ? "Uploading…" : label}
      </Button>
    </>
  );
}
