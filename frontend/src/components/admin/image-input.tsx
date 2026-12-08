"use client";

import { Loader2, Upload, X } from "lucide-react";
import { useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { useToast } from "@/providers/toast-provider";
import { SmartImage } from "@/components/ui/smart-image";
import { buttonClasses } from "@/components/ui/button";

export function ImageInput({
  value,
  onChange,
  label = "Image",
  hint = "Upload an image or paste an image URL.",
}: {
  value?: string | null;
  onChange: (value: string) => void;
  label?: string;
  hint?: string;
}) {
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = useMutation({
    mutationFn: (file: File) => adminApi.media.upload(file),
    onSuccess: (asset) => {
      onChange(asset.url);
      toast.success("Image uploaded", "The image URL has been filled in.");
    },
    onError: (error) => toast.error("Upload failed", getErrorMessage(error)),
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="label">{label}</label>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className={buttonClasses("secondary", "sm", "!py-1.5 !text-xs")}
          disabled={upload.isPending}
        >
          {upload.isPending ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
          {upload.isPending ? "Uploading..." : "Upload"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload.mutate(file);
            event.target.value = "";
          }}
        />
      </div>
      <div className="mt-2 flex gap-3">
        {value ? (
          <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-line">
            <SmartImage src={value} alt="Image preview" className="h-full w-full" sizes="96px" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/70 text-white"
              aria-label="Remove image"
            >
              <X size={11} />
            </button>
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <input
            className="input"
            value={value || ""}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://... or /uploads/..."
          />
          <p className="mt-1 text-[0.68rem] text-muted">{hint}</p>
        </div>
      </div>
    </div>
  );
}
