// Plain language: This post explains how reorganizing Archivist helped me learn
// its architecture and improve how it answers questions about my book.
// Technical role: Render the article and its metadata, using Cromblog’s existing
// draft-preview rules to keep an unpublished post off the production site.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { blogPosts, isDraftPost, type BlogPost } from "@/content/blog";
import { canPreviewDrafts } from "../draft-preview";

const post = blogPosts["archivist-vi-refactoring-and-refinement"] as BlogPost;
const hidden = isDraftPost(post) && !canPreviewDrafts();

export function generateMetadata(): Metadata {
  if (hidden) notFound();
  const image = post.image;
  return {
    title: isDraftPost(post) ? `${post.title} (draft)` : post.title,
    description: post.summary,
    robots: isDraftPost(post) ? { index: false, follow: false } : undefined,
    alternates: { canonical: post.href },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      publishedTime: isDraftPost(post) ? undefined : new Date(post.date).toISOString(),
      images: image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: post.title,
      description: post.summary,
      images: image ? [image.src] : undefined
    }
  };
}

export default function ArchivistVIRefactoringAndRefinementPage() {
  if (hidden) notFound();

  return (
    <article className="content-flow">
      <Link
        href="/cromblog"
        className="inline-flex text-sm text-pine-700 underline decoration-pine-300 underline-offset-4 hover:text-pine-950"
      >
        Back to Cromblog
      </Link>

      <div className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--panel-strong)] px-6 py-10 shadow-card sm:px-8 sm:py-14">
        <div className="mx-auto max-w-[760px] content-flow">
          <header className="content-flow">
            <p className="text-xs uppercase tracking-[0.22em] text-pine-700">Cromblog</p>
            <h1 className="font-serif text-4xl text-ink sm:text-5xl">{post.title}</h1>
            <p className="text-sm text-pine-700/80">
              {isDraftPost(post) ? "Draft · not published" : post.date} &middot; {post.readTime}
            </p>
          </header>

          <hr className="border-[color:var(--border)]" />

          <div className="article-prose" style={{ maxWidth: "none" }}>
            <p>
              Recently, I have been doing more work on <a href="https://archivist.mcrombie.com">Archivist</a>,
              though none of it amounts to a fancy new feature. This post is an update on refactoring
              and refinement and, like much of this blog, an exercise in my own edification. I have
              been trying to understand Archivist’s architecture more clearly and make its code
              easier to follow.
            </p>

            <p>
              Perhaps the biggest challenge I have found in developing software with AI assistance
              is that my codebase can outgrow my understanding of it. With Codex’s help, I have been
              trying to close that gap by reorganizing large files into smaller modules with clearer
              responsibilities. We also added plain-language introductions to the files and a numbered
              trail of 34 steps following a question through the application from beginning to end.
            </p>

            <p>
              To review, the application’s basic architecture works like this: React provides the
              chatbot interface. When someone submits a question, it travels to a Python backend
              using FastAPI. The backend coordinates a retrieval-augmented generation (RAG) pipeline,
              which searches the manuscript for relevant passages using a combination of semantic
              and keyword searches. For generated answers, a model accessed through the OpenAI API
              uses those passages to compose a response. Archivist then checks the response’s format
              and references before returning it to the screen.
            </p>

            <p>
              This new question trail makes it much easier for me to walk through the code and
              understand how the different parts work together.
            </p>

            <p>
              That investigation also helped me find a conspicuous oversight: Archivist struggled
              to say how many chapters the book contained, something I had thought would be trivial.
              The answer is twenty, by the way.
            </p>

            <p>
              The problem was that, although the table of contents was stored, the answering process
              wasn’t using it to understand the book’s overall structure. RAG is useful for finding
              passages relevant to a question, but searching for a few passages is not a reliable
              way to count all the chapters in a book. For that, Archivist needs an outline—a sort
              of cheat sheet.
            </p>

            <p>
              It now checks the table of contents against the imported documents and counts the
              numbered chapters directly. The verified outline can also be supplied separately
              when generating answers, giving Archivist a better understanding of the book’s
              organization. Plus, answering the chapter-count question itself requires no paid
              API call.
            </p>

            <p>
              We also made several less glamorous but worthwhile reliability improvements. Retries
              now preserve the original conversation context, and failed searches are treated as
              errors rather than valid answers. In the development tools, replacement indexes for
              custom archives are built and verified before taking the place of an existing one.
              We also added automated checks using GitHub Actions to help catch problems when
              changes are made to the code.
            </p>

            <p>
              For a while, I considered expanding Archivist into a general Virginia history archive,
              with curated sources and citations for serious historical research. After some
              reflection, I now think that would be biting off more than I can chew. Finding,
              preparing, and evaluating all those materials could become more work than writing
              the book itself!
            </p>

            <p>
              Besides, working through Archivist’s existing architecture has reminded me how much
              there is still to understand and improve without greatly expanding its scope. Keeping
              it dedicated to <em>Cradle of the Empire</em> gives it a manageable purpose, and perhaps
              a clearer one.
            </p>

            <p>
              Archivist may be nearing a sensible stopping point in scope, but that doesn’t mean I
              am going to stop refining it. I want it to remain a useful companion to the book,
              something visitors to my site can explore to get a sense of how I combine history
              with computer science.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
