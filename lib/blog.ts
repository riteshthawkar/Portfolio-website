export interface BlogPostMeta {
  slug: string
  title: string
  shortTitle: string
  venue: string
  tag: string
  date: string
  displayDate: string
  arxivId: string
  readTime: string
  summary: string
  coverSvg: string
  highlights: string[]
}

export const blogPosts: BlogPostMeta[] = [
  {
    slug: "what-to-trust-what-to-learn",
    title:
      "What to Trust, What to Learn: A Grounded Learning Curriculum for Self-Evolving Large Multimodal Models",
    shortTitle: "What to Trust, What to Learn",
    venue: "ICLR 2027",
    tag: "ICLR 2027 · Research Essay",
    date: "2026-12-25",
    displayDate: "Dec 2026",
    arxivId: "2612.29446",
    readTime: "9 min read",
    summary:
      "Self-evolving multimodal models stall when the Solver's own votes grade both answers and questions. Grounding answer sets in a frozen object detector and crediting the Proposer by held-out Solver progress raises Qwen3.5-9B by +3.03 points across 11 benchmarks with zero QA labels and zero test-time overhead.",
    coverSvg: "/blog/what-to-trust-what-to-learn/assets/fig_teaser.svg",
    highlights: [
      "+3.03 pts across 11 benchmarks",
      "+14.81 pp in-domain accuracy",
      "6 models · 0 QA labels",
    ],
  },
]
