import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";

async function RedirectToBrajVerified({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  permanentRedirect(`/braj-verified/${encodeURIComponent(id)}`);
  return null;
}

export default function LocalPlaceRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <RedirectToBrajVerified params={params} />
    </Suspense>
  );
}
