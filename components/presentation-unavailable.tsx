import Link from "next/link";

export function PresentationUnavailable() {
  return <section className="panel release-unavailable" role="status"><h1>Charts are unavailable for this release</h1><p>The published dataset is available through its versioned downloads. Chart views will return when a compatible presentation is available.</p><Link href="/data">Open the published data</Link></section>;
}
