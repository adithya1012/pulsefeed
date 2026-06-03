"use client";

import { useState } from "react";

type CopyLinkButtonProps = {
  url: string;
};

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const [label, setLabel] = useState("Copy Link");

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setLabel("Copied");

    window.setTimeout(() => {
      setLabel("Copy Link");
    }, 1500);
  }

  return (
    <button
      className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/20"
      onClick={handleCopy}
      type="button"
    >
      {label}
    </button>
  );
}