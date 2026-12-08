"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import { Camera, User } from "lucide-react";

export function Avatar({ userKey }: { userKey: string }) {
  const key = `avatar:${userKey}`;
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setSrc(localStorage.getItem(key) ?? "");
  }, [key]);

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas
        .getContext("2d")!
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      const data = canvas.toDataURL("image/jpeg", 0.85);
      localStorage.setItem(key, data);
      setSrc(data);
    } catch {
      setError("Could not use that image.");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <label className="group relative size-24 cursor-pointer overflow-hidden rounded-full border-2 border-emerald-500 bg-neutral-800 focus-within:ring-4 focus-within:ring-emerald-500/40">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="Profile picture" className="size-full object-cover" />
        ) : (
          <User className="m-auto mt-6 size-11 text-neutral-500" />
        )}
        <span className="absolute inset-x-0 bottom-0 flex justify-center bg-black/60 py-1 transition group-hover:bg-emerald-600">
          <Camera className="size-4 text-white" />
        </span>
        <input type="file" accept="image/*" onChange={onPick} className="sr-only" aria-label="Upload profile picture" />
      </label>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}