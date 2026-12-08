import type { Metadata } from "next";
import { Suspense } from "react";
import { HostView } from "@/components/HostView";

export const metadata: Metadata = {
  title: "Ирцийн хариу — Онлайн Урилга",
  robots: { index: false, follow: false },
};

async function Host({ params }: { params: PageProps<"/my/[slug]">["params"] }) {
  const { slug } = await params;
  return <HostView slug={slug} />;
}

/** The host's private answers page: /my/<slug>#<view key>. */
export default function HostPage({ params }: PageProps<"/my/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-neutral-100" />}>
      <Host params={params} />
    </Suspense>
  );
}
