import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Footer } from "@/components/footer"
import { Nav } from "@/components/nav"
import { blogPosts } from "@/lib/blog"
import { profile } from "@/lib/profile"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

export const metadata: Metadata = {
  title: `Blog | ${profile.person.name}`,
  description:
    "Research essays, visual explainers, and technical deep dives on self-evolving multimodal models and vision-language reasoning.",
}

export default function BlogIndexPage() {
  return (
    <>
      <Nav />
      <div className="vals-index-root">
        <main className="vals-index-shell">
          <header className="vals-index-header">
            <div className="vals-index-eyebrow">RESEARCH WRITING</div>
            <h1>Blog</h1>
            <p className="vals-index-desc">
              Research essays, visual walkthroughs, and experimental analyses on
              multimodal reasoning and self-evolving models.
            </p>
          </header>

          <div className="vals-index-list">
            {blogPosts.map((post) => (
              <article key={post.slug} className="vals-index-card">
                <Link
                  href={`/blog/${post.slug}`}
                  className="vals-index-card-link"
                >
                  <div className="vals-index-card-copy">
                    <div className="vals-index-meta">
                      <span className="vals-tag">{post.venue}</span>
                      <span>{post.displayDate}</span>
                      <span>&middot;</span>
                      <span>arXiv:{post.arxivId}</span>
                      <span>&middot;</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h2>{post.title}</h2>
                    <p>{post.summary}</p>

                    <div className="vals-index-pills">
                      {post.highlights.map((item) => (
                        <span key={item} className="vals-index-pill">
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="vals-index-cta">
                      Read essay
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="vals-index-thumb">
                    <img
                      src={`${basePath}${post.coverSvg}`}
                      alt={post.shortTitle}
                    />
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </main>
      </div>
      <Footer />
    </>
  )
}
