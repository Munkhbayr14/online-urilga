import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { PublishedInvitation } from "@/components/PublishedInvitation";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import { getPublishedInvitation } from "@/lib/server/orders";
import { eventTitle } from "@/lib/theme";

/** One disk read per request, shared by the metadata and the page. */
const loadInvitation = cache(getPublishedInvitation);

export async function generateMetadata({ params }: PageProps<"/i/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await loadInvitation(slug);
  if (!invitation) return { title: "Урилга олдсонгүй — Онлайн Урилга", robots: { index: false } };
  const { template } = invitation;
  const { sampleData } = template;
  const date = formatDotDate(getEventDateParts(sampleData.eventDate));
  const title = eventTitle(template);
  const description = `${sampleData.eyebrow} · ${date} · ${sampleData.venue.name}`;
  return {
    title,
    description,
    // Personal invitations: reachable by link, kept out of search results.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website" },
  };
}

async function Invitation({ params }: { params: PageProps<"/i/[slug]">["params"] }) {
  const { slug } = await params;
  const invitation = await loadInvitation(slug);
  if (!invitation) notFound();
  return <PublishedInvitation template={invitation.template} cover={invitation.cover} photos={invitation.photos} slug={slug} />;
}

export default function InvitationPage({ params }: PageProps<"/i/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-neutral-950" />}>
      <Invitation params={params} />
    </Suspense>
  );
}
