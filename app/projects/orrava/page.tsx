import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Orrava | Clashvergence",
  description:
    "Follow seventeen founding bands across six continents in a shared world that advances one year every hour."
};

export default function OrravaPage() {
  return (
    <iframe
      title="Orrava, a live Clashvergence world"
      src="/orrava/index.html"
      className="block w-full border-0"
      style={{ height: "100dvh" }}
    >
      <a href="/orrava/index.html">Open the live atlas</a>
    </iframe>
  );
}
