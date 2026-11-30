"use client";
import { useActionState, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { updateProfile } from "@/actions/profile.actions";

const inp =
  "h-10 w-full rounded-lg border border-[#0E3A24]/20 px-3 text-sm focus:outline-none focus:border-[#3B7A42]";

/** Uploads one photo straight to Cloudinary using the server-issued signature. */
async function uploadAvatar(file: File): Promise<string> {
  const sig = await fetch("/api/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder: "siddique-organics/profile" }),
  }).then((r) => r.json());
  if (sig.error) throw new Error(sig.error);

  const fd = new FormData();
  fd.append("file", file);
  fd.append("api_key", sig.apiKey);
  fd.append("timestamp", String(sig.timestamp));
  fd.append("folder", sig.folder);
  fd.append("signature", sig.signature);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    { method: "POST", body: fd },
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || "Upload failed");
  return data.secure_url as string;
}

export default function ProfileForm({
  initialName,
  initialImage,
}: {
  initialName: string;
  initialImage: string | null;
}) {
  const [state, action, pending] = useActionState(updateProfile, null);
  const [image, setImage] = useState(initialImage ?? "");
  const [name, setName] = useState(initialName);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function onPick(files: FileList | null) {
    const file = files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setUploadError("");
    setUploading(true);
    try {
      setImage(await uploadAvatar(file));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="image" value={image} />

      {/* Photo */}
      <div className="flex items-center gap-4">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-[#0E3A24]/15 bg-[#3B7A42] text-2xl font-bold text-white">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            (name || "U").charAt(0).toUpperCase()
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#0E3A24]/20 px-3 text-sm font-medium text-[#0E3A24] hover:border-[#3B7A42] hover:text-[#3B7A42]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Change photo"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={uploading}
              onChange={(e) => onPick(e.target.files)}
            />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => setImage("")}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
      </div>
      {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

      {/* Name */}
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Display name</span>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={60}
          required
          className={inp}
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          disabled={pending || uploading}
          className="h-10 rounded-lg bg-[#0E3A24] px-4 text-sm font-semibold text-white hover:bg-[#3B7A42] disabled:opacity-60"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
        {state && (
          <span
            className={`text-sm ${state.success ? "text-[#3B7A42]" : "text-red-600"}`}
          >
            {state.message}
          </span>
        )}
      </div>
    </form>
  );
}
