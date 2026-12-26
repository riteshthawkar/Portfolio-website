"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

import { MathTex } from "./katex-math"
import "./vals-editorial.css"

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
const asset = (path: string) =>
  `${basePath}/blog/what-to-trust-what-to-learn/${path}`

const TOC_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Why Signals Fail" },
  { id: "curriculum", label: "Curriculum" },
  { id: "window", label: "Teaching Window" },
  { id: "results", label: "Benchmark Results" },
  { id: "mechanism", label: "Ablations & Controls" },
  { id: "examples", label: "Examples" },
  { id: "citation", label: "Citation" },
]

const VIDEO_CHAPTERS = [
  { time: 0, stamp: "00:00", label: "Overview" },
  { time: 12.2, stamp: "00:12", label: "Why Loops Fail" },
  { time: 23.8, stamp: "00:24", label: "Curriculum" },
  { time: 46.4, stamp: "00:46", label: "11-Bench Gains" },
  { time: 55.5, stamp: "00:56", label: "Ablations" },
]

interface BoxSpec {
  label: string
  x: number
  y: number
  w: number
  h: number
  labelBelow?: boolean
}

interface BranchSpec {
  question: string
  anchorsText: string
  witnessText: string
  anchors: BoxSpec[]
  witness: BoxSpec
}

interface SceneSpec {
  id: string
  thumbLabel: string
  img: string
  b0: BranchSpec
  b1: BranchSpec
}

const SCENES: SceneSpec[] = [
  {
    id: "PHOTO 1 OF 4",
    thumbLabel: "01 · Living Room",
    img: asset("qual/window_000000226296.jpg"),
    b0: {
      question: "“Which object is left of the chair and below the tv?”",
      anchorsText: "chair, tv",
      witnessText: "{ couch }",
      anchors: [
        { label: "chair", x: 42, y: 62, w: 10, h: 19 },
        { label: "tv", x: 65, y: 35, w: 23, h: 23 },
      ],
      witness: {
        label: "couch (witness)",
        x: 22,
        y: 62,
        w: 18,
        h: 17,
        labelBelow: true,
      },
    },
    b1: {
      question: "“Which object is right of the chair and above the couch?”",
      anchorsText: "chair, couch",
      witnessText: "{ tv }",
      anchors: [
        { label: "chair", x: 42, y: 62, w: 10, h: 19 },
        { label: "couch", x: 22, y: 62, w: 18, h: 17 },
      ],
      witness: { label: "tv (witness)", x: 65, y: 35, w: 23, h: 23 },
    },
  },
  {
    id: "PHOTO 2 OF 4",
    thumbLabel: "02 · Lounge",
    img: asset("qual/window_000000292871.jpg"),
    b0: {
      question: "“Which object is right of the tv and below the tv?”",
      anchorsText: "tv",
      witnessText: "{ chair }",
      anchors: [{ label: "tv", x: 60, y: 37, w: 13, h: 14 }],
      witness: { label: "chair (witness)", x: 79, y: 52, w: 20, h: 36 },
    },
    b1: {
      question: "“Which object is left of the chair and below the tv?”",
      anchorsText: "chair, tv",
      witnessText: "{ couch }",
      anchors: [
        { label: "chair", x: 79, y: 52, w: 20, h: 36 },
        { label: "tv", x: 60, y: 37, w: 13, h: 14 },
      ],
      witness: { label: "couch (witness)", x: 16, y: 56, w: 36, h: 42 },
    },
  },
  {
    id: "PHOTO 3 OF 4",
    thumbLabel: "03 · Desk Setup",
    img: asset("qual/window_000000376078.jpg"),
    b0: {
      question: "“Which object is left of the tv and below the tv?”",
      anchorsText: "tv (monitor)",
      witnessText: "{ keyboard }",
      anchors: [{ label: "tv", x: 60, y: 15, w: 29, h: 44 }],
      witness: { label: "keyboard (witness)", x: 17, y: 52, w: 39, h: 35 },
    },
    b1: {
      question: "“Which object is right of the keyboard and below the tv?”",
      anchorsText: "keyboard, tv",
      witnessText: "{ mouse }",
      anchors: [
        { label: "keyboard", x: 17, y: 52, w: 39, h: 35 },
        { label: "tv", x: 60, y: 15, w: 29, h: 44 },
      ],
      witness: { label: "mouse (witness)", x: 59, y: 65, w: 9, h: 25 },
    },
  },
  {
    id: "PHOTO 4 OF 4",
    thumbLabel: "04 · Banquet Table",
    img: asset("qual/window_000000426844.jpg"),
    b0: {
      question:
        "“Which object is left of the person and below the wine glass?”",
      anchorsText: "person, wine glass",
      witnessText: "{ knife } (shared)",
      anchors: [
        { label: "person", x: 84, y: 32, w: 15, h: 48 },
        { label: "wine glass", x: 62, y: 46, w: 6, h: 14 },
      ],
      witness: { label: "knife (witness)", x: 58, y: 84, w: 6, h: 13 },
    },
    b1: {
      question:
        "“Which object is left of the person and below the wine glass?”",
      anchorsText: "person, wine glass",
      witnessText: "{ knife } (shared)",
      anchors: [
        { label: "person", x: 84, y: 32, w: 15, h: 48 },
        { label: "wine glass", x: 62, y: 46, w: 6, h: 14 },
      ],
      witness: { label: "knife (witness)", x: 58, y: 84, w: 6, h: 13 },
    },
  },
]

type QualCategory = "all" | "spatial" | "count" | "limits"

interface QualItem {
  category: Exclude<QualCategory, "all">
  img: string
  alt: string
  meta: string
  question: string
  baseText: string
  baseGood?: boolean
  oursText: string
  oursGood?: boolean
  note?: string
}

const QUAL_ITEMS: QualItem[] = [
  {
    category: "spatial",
    img: asset("qual/cvbench_1258.jpg"),
    alt: "CV-Bench relation car and truck",
    meta: "CV-BENCH · RELATION",
    question: "Where is the car (red) relative to the truck?",
    baseText: "Base: above ✗",
    oursText: "Ours: below ✓",
    oursGood: true,
  },
  {
    category: "spatial",
    img: asset("qual/cvbench_1196.jpg"),
    alt: "CV-Bench relation dining table and couch",
    meta: "CV-BENCH · RELATION",
    question: "Where is the dining table relative to the couch?",
    baseText: "Base: above ✗",
    oursText: "Ours: below ✓",
    oursGood: true,
  },
  {
    category: "spatial",
    img: asset("qual/cvbench_2107.jpg"),
    alt: "CV-Bench distance books, table, bookcase",
    meta: "CV-BENCH · DISTANCE",
    question: "Closer to the books: table (blue) or bookcase (green)?",
    baseText: "Base: bookcase ✗",
    oursText: "Ours: table ✓",
    oursGood: true,
  },
  {
    category: "spatial",
    img: asset("qual/cvbench_1474.jpg"),
    alt: "CV-Bench depth chair and bookcase",
    meta: "CV-BENCH · DEPTH",
    question: "Closer to the camera: chair (red) or bookcase (blue)?",
    baseText: "Base: bookcase ✗",
    oursText: "Ours: chair ✓",
    oursGood: true,
  },
  {
    category: "spatial",
    img: asset("qual/cvbench_1987.jpg"),
    alt: "CV-Bench depth trailer and bus",
    meta: "CV-BENCH · DEPTH",
    question: "Closer to the camera: trailer (red) or bus (blue)?",
    baseText: "Base: trailer ✗",
    oursText: "Ours: bus ✓",
    oursGood: true,
  },
  {
    category: "count",
    img: asset("qual/cvbench_756.jpg"),
    alt: "CV-Bench count trucks",
    meta: "CV-BENCH · COUNT",
    question: "How many trucks are in the image?",
    baseText: "Base: three ✗",
    oursText: "Ours: two ✓",
    oursGood: true,
  },
  {
    category: "count",
    img: asset("qual/mmstar_330.jpg"),
    alt: "MMStar count guitarists",
    meta: "MMSTAR · COUNT",
    question: "How many persons are playing guitar in the concert?",
    baseText: "Base: two ✗",
    oursText: "Ours: one ✓",
    oursGood: true,
  },
  {
    category: "count",
    img: asset("qual/mmstar_508.jpg"),
    alt: "MMStar size hoops",
    meta: "MMSTAR · SIZE",
    question: "Are the two hoops in the picture the same size?",
    baseText: "Base: not same ✗",
    oursText: "Ours: same ✓",
    oursGood: true,
  },
  {
    category: "count",
    img: asset("qual/ai2d_1752.jpg"),
    alt: "AI2D count layers",
    meta: "AI2D · COUNT",
    question: "How many layers are shown?",
    baseText: "Base: eight ✗",
    oursText: "Ours: four ✓",
    oursGood: true,
  },
  {
    category: "limits",
    img: asset("qual/chartqa_1165.jpg"),
    alt: "ChartQA unchanged example",
    meta: "CHARTQA · UNCHANGED",
    question: "How many countries have a value above 49%?",
    baseText: "Base: two ✗",
    oursText: "Ours: two ✗",
    oursGood: false,
    note: "(GT: three)",
  },
  {
    category: "limits",
    img: asset("qual/cvbench_2004.jpg"),
    alt: "CV-Bench failure case cone and pedestrian",
    meta: "CV-BENCH · FAILURE",
    question: "Closer to the camera: cone (red) or pedestrian (blue)?",
    baseText: "Base: cone ✓",
    baseGood: true,
    oursText: "Ours: pedestrian ✗",
    oursGood: false,
  },
]

const BIBTEX = `@misc{thawkar2026trustlearngroundedlearning,
      title={What to Trust, What to Learn: A Grounded Learning Curriculum for Self-Evolving Large Multimodal Models},
      author={Ritesh Thawkar and Sara Ghaboura and Omkar Thawakar and Salman Khan and Fahad Shahbaz Khan and Jorma Laaksonen and Rao Muhammad Anwer},
      year={2026},
      eprint={2612.29446},
      archivePrefix={arXiv},
      primaryClass={cs.CV},
      url={https://arxiv.org/abs/2612.29446},
}`

export function GroundedCurriculumPost() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [activeChapter, setActiveChapter] = useState(0)
  const [activeToc, setActiveToc] = useState("overview")

  // Interactive Teaching Window state
  const [activeSceneIdx, setActiveSceneIdx] = useState(0)
  const [activeBranch, setActiveBranch] = useState<"b0" | "b1">("b0")
  const [showBoxes, setShowBoxes] = useState(true)
  const [coinState, setCoinState] = useState<{
    flips: number
    pick: 0 | 1 | null
  }>({ flips: 0, pick: null })

  // Qualitative filters
  const [qualFilter, setQualFilter] = useState<QualCategory>("all")

  // Lightbox
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null,
  )

  // BibTeX copy
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const updateToc = () => {
      const pos = window.scrollY + 140
      let current = TOC_ITEMS[0].id
      for (const item of TOC_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && el.offsetTop <= pos) {
          current = item.id
        }
      }
      setActiveToc(current)
    }

    updateToc()
    window.addEventListener("scroll", updateToc, { passive: true })
    return () => window.removeEventListener("scroll", updateToc)
  }, [])

  useEffect(() => {
    if (!lightbox) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [lightbox])

  const seekToChapter = (idx: number) => {
    const target = VIDEO_CHAPTERS[idx].time
    const video = videoRef.current
    setActiveChapter(idx)
    if (!video) return

    const playAt = () => {
      try {
        video.currentTime = target
      } catch {
        // Ignore seek errors before metadata is ready.
      }
      const p = video.play()
      if (p && typeof p.catch === "function") {
        p.catch(() => {})
      }
    }

    if (video.readyState >= 1) {
      playAt()
    } else {
      video.addEventListener("loadedmetadata", playAt, { once: true })
      video.load()
    }
  }

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    const t = video.currentTime
    let idx = 0
    for (let i = 0; i < VIDEO_CHAPTERS.length; i++) {
      if (t + 0.15 >= VIDEO_CHAPTERS[i].time) idx = i
    }
    setActiveChapter(idx)
  }

  const flipCoin = () => {
    const pick: 0 | 1 = Math.random() < 0.5 ? 0 : 1
    setCoinState((prev) => ({ flips: prev.flips + 1, pick }))
  }

  const copyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  }

  const scene = SCENES[activeSceneIdx]
  const branchData = scene[activeBranch]
  const witness = branchData.witness
  const witnessLabelY =
    witness.labelBelow || witness.y <= 10
      ? Math.min(96, witness.y + witness.h + 4.8)
      : witness.y - 1.5
  const witnessLabelW = Math.min(34, witness.label.length * 1.65 + 3.4)
  const witnessLabelX = Math.max(1, Math.min(witness.x, 99 - witnessLabelW))

  const visibleQualItems =
    qualFilter === "all"
      ? QUAL_ITEMS
      : QUAL_ITEMS.filter((item) => item.category === qualFilter)

  return (
    <div className="vals-post-root">
      <div className="vals-page-grid">
        {/* Left-Side Sticky Table of Contents */}
        <aside className="vals-toc-col" aria-label="Table of contents">
          <div className="vals-toc-sticky">
            <Link href="/blog" className="vals-back-link">
              &larr; All Posts
            </Link>
            <nav className="vals-toc-rail">
              <div className="vals-toc-head">ON THIS PAGE</div>
              <ul className="vals-toc-list">
                {TOC_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className={activeToc === item.id ? "active" : undefined}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* Main Editorial Column */}
        <main className="vals-article-col">
          <Link href="/blog" className="vals-back-link vals-mobile-back">
            &larr; All Posts
          </Link>

          {/* Header */}
          <header className="vals-article-header" id="overview">
            <div className="vals-meta-row">
              <span className="vals-tag">ICLR 2027 · RESEARCH</span>
              <span className="vals-meta-date">ARXIV:2612.29446</span>
            </div>

            <h1>
              What to Trust, What to Learn: A Grounded Learning Curriculum for
              Self-Evolving Large Multimodal Models
            </h1>

            <p className="vals-deck">
              Self-evolving multimodal models stall when the Solver&apos;s own
              votes grade both answers and questions. Grounding answer sets in a
              frozen object detector and crediting the Proposer by held-out
              Solver progress raises Qwen3.5-9B by <strong>+3.03 points</strong>{" "}
              across 11 benchmarks with zero QA labels and zero test-time
              overhead.
            </p>

            <div className="vals-byline-block">
              <div className="vals-authors">
                <a
                  href="https://openreview.net/profile?id=~Ritesh_Thawkar1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ritesh Thawkar<sup>1,*,&dagger;</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Sara_Ghaboura1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Sara Ghaboura<sup>1,*</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Omkar_Thawakar1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Omkar Thawakar<sup>1</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Salman_Khan4"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Salman Khan<sup>1</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Fahad_Shahbaz_Khan1"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fahad Shahbaz Khan<sup>1,2</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Jorma_Laaksonen2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Jorma Laaksonen<sup>3</sup>
                </a>
                ,{" "}
                <a
                  href="https://openreview.net/profile?id=~Rao_Muhammad_Anwer2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Rao Muhammad Anwer<sup>1</sup>
                </a>
              </div>
              <div className="vals-affils">
                <sup>1</sup>Mohamed bin Zayed University of Artificial
                Intelligence, UAE &nbsp;&middot;&nbsp; <sup>2</sup>Link&ouml;ping
                University, Sweden &nbsp;&middot;&nbsp; <sup>3</sup>Aalto
                University, Finland
              </div>
              <div className="vals-author-notes author-notes">
                <sup>*</sup>Equal contribution &nbsp;&middot;&nbsp;{" "}
                <sup>&dagger;</sup>Corresponding author (
                <a href="mailto:Ritesh.Thawkar@mbzuai.ac.ae">
                  Ritesh.Thawkar@mbzuai.ac.ae
                </a>
                )
              </div>
            </div>

            <div className="vals-resource-row">
              <a
                className="vals-res-btn primary"
                href="https://arxiv.org/abs/2612.29446"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                arXiv Paper
              </a>
              <a
                className="vals-res-btn"
                href="https://github.com/mbzuai-oryx/Grounded-Self-Evolving-Curriculum"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.26-1.28-5.26-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.41-5.27 5.69.41.36.78 1.07.78 2.16 0 1.56-.01 2.82-.01 3.2 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                GitHub Code
              </a>
              <a
                className="vals-res-btn"
                href="https://huggingface.co/Ritesh-hf/Grounded-Self-Evolving-Curriculum"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" fill="#B24520">
                  <path d="M1.4446 11.5059c0 1.1021.1673 2.1585.4847 3.1563-.0378-.0028-.0691-.0058-.1058-.0058-.4209 0-.8015.16-1.0704.4512-.3454.3737-.4984.8335-.4316 1.293a1.576 1.576 0 0 0 .2148.5978c-.2319.1864-.4018.4456-.4844.7578-.0646.2448-.131.7543.2149 1.2794a1.4552 1.4552 0 0 0-.0625.1055c-.208.3923-.2207.8372-.0371 1.25.2783.6258.9696 1.1175 2.3126 1.6467.8356.3292 1.5988.5411 1.6056.543 1.1046.2847 2.104.4277 2.969.4277 1.4173 0 2.4754-.3849 3.1525-1.1446 1.538.2651 2.791.1403 3.592.006.6773.7555 1.7332 1.1387 3.1467 1.1387.8649 0 1.8643-.143 2.969-.4278.0068-.0019.77-.2138 1.6056-.543 1.343-.5292 2.0343-1.0208 2.3126-1.6466.1836-.4129.171-.8577-.037-1.25a1.4685 1.4685 0 0 0-.0626-.1056c.346-.525.2795-1.0346.2149-1.2793-.0826-.3122-.2525-.5714-.4844-.7579.11-.1816.1831-.3788.2148-.5977.0669-.4595-.0862-.9193-.4316-1.293-.2688-.2913-.6495-.4513-1.0704-.4513-.0209 0-.0376.0008-.0588.0018.3162-.9966.4846-2.0518.4846-3.1523 0-5.807-4.7362-10.5144-10.5789-10.5144-5.8426 0-10.5788 4.7073-10.5788 10.5144Zm10.5788-9.4831c5.2727 0 9.5476 4.246 9.5476 9.483a9.4201 9.4201 0 0 1-.2696 2.2365c-.0039-.0047-.0079-.011-.0117-.0156-.274-.3255-.6679-.5059-1.1075-.5059-.352 0-.714.1155-1.0763.3438-.2403.1517-.5058.422-.7793.7598-.2534-.3492-.608-.5832-1.0137-.6465a1.5174 1.5174 0 0 0-.2344-.0176c-.9263 0-1.4828.7993-1.6935 1.5177-.1046.2426-.6065 1.3482-1.3614 2.0978-1.1681 1.1601-1.4458 2.3534-.8396 3.6382-.843.1029-1.5836.0927-2.365-.006.5906-1.212.3626-2.4388-.8426-3.6322-.755-.7496-1.2568-1.8552-1.3614-2.0978-.2107-.7184-.7673-1.5177-1.6935-1.5177-.078 0-.1568.0054-.2344.0176-.4057.0633-.7604.2973-1.0137.6465-.2735-.3379-.539-.6081-.7794-.7598-.3622-.2283-.7243-.3438-1.0762-.3438-.4266 0-.8094.171-1.0821.4786a9.4208 9.4208 0 0 1-.2598-2.1936c0-5.237 4.2749-9.483 9.5475-9.483z" />
                </svg>
                Models (HF)
              </a>
              <a
                className="vals-res-btn"
                href="https://mbzuai-oryx.github.io/Grounded-Self-Evolving-Curriculum/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                Project Page
              </a>
              <a className="vals-res-btn" href="#video">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="6 4 20 12 6 20 6 4" />
                </svg>
                Video
              </a>
              <a className="vals-res-btn" href="#citation">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                BibTeX
              </a>
            </div>

            {/* Chaptered Explainer Video */}
            <div className="vals-video-wrap" id="video">
              <video
                ref={videoRef}
                className="vals-video-el"
                controls
                playsInline
                preload="metadata"
                poster={asset("video/explainer-poster.jpg")}
                onTimeUpdate={handleTimeUpdate}
              >
                <source src={asset("video/explainer.mp4")} type="video/mp4" />
              </video>
              <div
                className="vals-chapter-strip"
                role="group"
                aria-label="Video chapters"
              >
                {VIDEO_CHAPTERS.map((chapter, idx) => (
                  <button
                    key={chapter.label}
                    type="button"
                    className={`vals-ch-btn${activeChapter === idx ? " active" : ""}`}
                    onClick={() => seekToChapter(idx)}
                  >
                    <span>{chapter.stamp}</span> {chapter.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          {/* Editorial Prose */}
          <article className="vals-prose prose">
            <p>
              Most self-evolving multimodal loops work the same way. A Proposer
              and a Solver initialized from one backbone train together on
              unlabeled images: the Proposer asks a question, the Solver samples
              several answers, the majority vote becomes the pseudo-label, and
              answer disagreement rewards the Proposer for asking harder
              questions.
            </p>
            <p>
              That removes human annotation, yet leaves one uncomfortable
              question:{" "}
              <strong>
                can a model trust its own guesses to grade both answers and
                questions?
              </strong>
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_teaser.svg")}
                alt="Figure 1: Proposer bias, Solver bias, and the Grounded Learning Curriculum"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_teaser.svg"),
                    alt: "Figure 1: Proposer bias, Solver bias, and the Grounded Learning Curriculum",
                  })
                }
              />
            </figure>

            <p>
              <strong>Both self-defined signals fail systematically.</strong>{" "}
              When we audit self-evolving loops across seven checkpoints and
              synthetic scenes with checkable ground truth, two failure modes
              appear immediately. First, agreement does not certify correctness:
              a confident visual mistake produces 100% vote consensus. Second,
              entropy rewards pay invalid or ambiguous prompts far more than
              valid questions, because invalid prompts scatter the Solver&apos;s
              answers.
            </p>

            {/* Section: Problem */}
            <h2 id="problem">Why Self-Evolving Signals Fail</h2>

            <p>
              <strong>Solver bias scales up with the model.</strong> Across
              seven checkpoints on POPE and HallusionBench, unanimous errors
              account for 14.5% to 76.7% of all wrong majority answers. Inside
              Qwen2.5-VL, scaling from 3B to 32B does not eliminate unanimous
              mistakes. It raises the unanimous share of wrong majorities from{" "}
              <code>41.78%</code> to <code>76.71%</code> on POPE and from{" "}
              <code>14.55%</code> to <code>51.75%</code> on HallusionBench. Any
              filter computed solely from vote counts assigns the exact same
              confidence to a 5/5 error and a 5/5 hit, yielding tie-aware{" "}
              <MathTex tex="\mathrm{AUC} = 0.50" />.
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_solver_bias.svg")}
                alt="Figure 2: Unanimous error share across 7 checkpoints and invalid prompt rates on synthetic scenes"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_solver_bias.svg"),
                    alt: "Figure 2: Unanimous error share across 7 checkpoints and invalid prompt rates on synthetic scenes",
                  })
                }
              />
            </figure>

            <p>
              <strong>Proposer bias rewards broken questions.</strong> On
              synthetic scenes where question validity can be verified directly,
              five-draw entropy rewards pay scattered answers 5.5&times; their
              population reward. After 64 updates of a Qwen3.5-4B Proposer,
              invalid prompts climb from <code>20.83%</code> to{" "}
              <code>36.46%</code>, and semantic errors nearly double from{" "}
              <code>16.67%</code> to <code>31.60%</code>. A nonsense prompt
              asking about absent boxes scores <code>0.99</code>, beating a
              valid hard counting question at <code>0.91</code>.
            </p>

            <div className="vals-table-block">
              <div className="vals-table-caption">
                <strong>Table S3.</strong> Proposer reward ablation on 24
                held-out synthetic scenes (Qwen3.5-4B, 64 updates, mean &plusmn;
                SD over three seeds).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table">
                  <thead>
                    <tr>
                      <th className="left">Metric on 24 Held-Out Scenes (%)</th>
                      <th>Untrained Ref.</th>
                      <th>Entropy Reward</th>
                      <th>Validity-Gated Entropy</th>
                      <th>Validity Only</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="left">Invalid Questions &darr;</td>
                      <td>20.83</td>
                      <td className="vals-c-terra">36.46 &plusmn; 2.08</td>
                      <td>18.75 &plusmn; 6.51</td>
                      <td className="vals-c-green">0.35 &plusmn; 0.60</td>
                    </tr>
                    <tr>
                      <td className="left">Semantic Errors &darr;</td>
                      <td>16.67</td>
                      <td className="vals-c-terra">31.60 &plusmn; 1.59</td>
                      <td>13.89 &plusmn; 6.10</td>
                      <td className="vals-c-green">0.00 &plusmn; 0.00</td>
                    </tr>
                    <tr>
                      <td className="left">Unique Valid Questions &uarr;</td>
                      <td>45.83</td>
                      <td>39.93 &plusmn; 1.59</td>
                      <td>
                        <strong>47.57 &plusmn; 3.35</strong>
                      </td>
                      <td>43.40 &plusmn; 2.62</td>
                    </tr>
                    <tr>
                      <td className="left">Empty Proposal Pools &darr;</td>
                      <td>4.17</td>
                      <td className="vals-c-terra">18.06 &plusmn; 2.41</td>
                      <td>1.39 &plusmn; 2.41</td>
                      <td className="vals-c-green">0.00 &plusmn; 0.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="vals-table-foot">
                Mean entropy reward during training is 0.56 for invalid
                questions versus 0.26 for valid ones, explaining why entropy
                training raises empty proposal pools from 4.17% to 18.06%.
              </div>
            </div>

            {/* Section: Curriculum */}
            <h2 id="curriculum">A Grounded Learning Curriculum</h2>

            <p>
              Our curriculum separates <strong>what to trust</strong> from{" "}
              <strong>what to learn</strong>. Instead of letting Solver
              consensus define truth, a frozen object detector checks candidate
              questions against visual witnesses. Instead of rewarding
              disagreement, the Proposer earns credit only when its chosen
              questions improve Solver likelihood on separate held-out probe
              images.
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_architecture.svg")}
                alt="Figure 3: Four stages of the Grounded Learning Curriculum"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_architecture.svg"),
                    alt: "Figure 3: Four stages of the Grounded Learning Curriculum",
                  })
                }
              />
            </figure>

            <p>
              <strong>Stage 1: Positive visual evidence from a frozen detector.</strong>{" "}
              For each unlabeled photograph <MathTex tex="I" />, a frozen
              RT-DETRv2 detector returns categories and boxes. A fixed spatial
              grammar compiles questions asking for an object category
              satisfying both a horizontal and a vertical relation to one or two
              named anchors. Every category with a complete detected witness
              enters the supported set <MathTex tex="W(I, q)" />. Questions
              without witnesses are dropped, and multi-witness questions keep
              every supported answer.
            </p>
            <p>
              <strong>Stage 2: Marginal likelihood over the supported set.</strong>{" "}
              Letting <MathTex tex="\ell_\theta(a \mid I, q)" /> denote the
              log-probability of answer <MathTex tex="a" /> including its
              end-of-message token, the Solver maximizes total probability over{" "}
              <MathTex tex="W(I, q)" />:
            </p>
            <MathTex
              display
              tex="\mathcal{L}_S(I, q) = -s_\theta(I, q), \qquad s_\theta(I, q) = \log \sum_{a \in W(I, q)} \exp \ell_\theta(a \mid I, q)"
            />
            <p>
              <strong>Stage 3: Matched Solver trials on separate held-out probes.</strong>{" "}
              Across each window of four images, the Proposer{" "}
              <MathTex tex="\pi_\phi(q \mid I, M)" /> scores candidates strictly
              blind to <MathTex tex="W" /> by YES-minus-NO log-odds and samples
              two independent batches <MathTex tex="B_0" /> and{" "}
              <MathTex tex="B_1" />. Two identical Solver copies (sharing
              weights, optimizer moments, and RNG state) each take two updates
              on <MathTex tex="B_0" /> and <MathTex tex="B_1" />, then measure
              probe progress across 64 held-out probe images{" "}
              <MathTex tex="\mathcal{P}" />:
            </p>
            <MathTex
              display
              tex="U_b = \frac{1}{|\mathcal{P}|} \sum_{(I, q) \in \mathcal{P}} \big[\, s_{\theta_b}(I, q) - s_\theta(I, q) \,\big]"
            />
            <p>
              <strong>Stage 4: Unbiased progress credit and fair-coin commitment.</strong>{" "}
              Treating <MathTex tex="\Delta = U_0 - U_1" /> as a constant, the
              Proposer credits <MathTex tex="B_0" /> by{" "}
              <MathTex tex="+\Delta" /> and <MathTex tex="B_1" /> by{" "}
              <MathTex tex="-\Delta" />:
            </p>
            <MathTex
              display
              tex="\mathcal{L}_P = -\frac{\Delta}{2} \left[ \sum_{q \in B_0} \log \pi_\phi(q \mid I_q, M_q) - \sum_{q \in B_1} \log \pi_\phi(q \mid I_q, M_q) \right]"
            />
            <p>
              Rather than keeping whichever branch scored higher, an independent
              fair coin <MathTex tex="c \sim \mathrm{Bernoulli}(\tfrac{1}{2})" />{" "}
              picks the continuing Solver branch <MathTex tex="\theta_c" />,
              keeping Solver updates strictly on-policy and free of selection
              bias. Because probe scoring is teacher-forced with no decoding,
              learning the Proposer adds only ~10% wall-clock over a frozen
              paired control (77 s vs. 70 s per window).
            </p>
            <p>
              <strong>Zero test-time overhead.</strong> No task-specific QA
              labels, no teacher VLM, and no external answer judge appear
              anywhere in training. At inference, only the trained Solver runs
              from the raw image alone.
            </p>

            {/* Section: Interactive Teaching Window */}
            <h2 id="window">Inside One Real Teaching Window</h2>

            <p>
              Step 1,480 of Qwen3.5-9B training illustrates how the two
              decisions stay decoupled on four real COCO photographs. Branch{" "}
              <MathTex tex="B_0" /> achieves positive probe progress (
              <MathTex tex="U_0 = +0.023" />) while <MathTex tex="B_1" /> drops
              slightly (<MathTex tex="U_1 = -0.010" />), sending credit{" "}
              <MathTex tex="\Delta = +0.034" /> toward <MathTex tex="B_0" />.
              Yet the fair coin independently picks branch{" "}
              <MathTex tex="\theta_1" /> to keep Solver updates on-policy.
            </p>

            <div className="vals-instrument" id="window-instrument">
              <div className="vi-top">
                <div className="vi-tabs">
                  <button
                    type="button"
                    className={`vi-tab${activeBranch === "b0" ? " active" : ""}`}
                    onClick={() => setActiveBranch("b0")}
                  >
                    Branch <MathTex tex="B_0" /> (<MathTex tex="U_0 = +0.023" />)
                  </button>
                  <button
                    type="button"
                    className={`vi-tab${activeBranch === "b1" ? " active" : ""}`}
                    onClick={() => setActiveBranch("b1")}
                  >
                    Branch <MathTex tex="B_1" /> (<MathTex tex="U_1 = -0.010" />)
                  </button>
                </div>
                <label className="vi-check">
                  <input
                    type="checkbox"
                    checked={showBoxes}
                    onChange={(e) => setShowBoxes(e.target.checked)}
                  />
                  <span>RT-DETRv2 Boxes</span>
                </label>
              </div>

              <div className="vi-stage">
                <img
                  src={scene.img}
                  alt="Real COCO teaching window photograph"
                />
                <svg
                  className={`vi-svg${showBoxes ? "" : " hidden-boxes"}`}
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {branchData.anchors.map((a) => {
                    const ly = Math.max(5, a.y - 1.5)
                    const bw = Math.max(10, a.label.length * 1.35 + 3)
                    return (
                      <g key={`${a.label}-${a.x}-${a.y}`}>
                        <rect
                          x={a.x}
                          y={a.y}
                          width={a.w}
                          height={a.h}
                          fill="rgba(178, 69, 32, 0.14)"
                          stroke="#DF8459"
                          strokeWidth="0.7"
                          strokeDasharray="1.8 1.2"
                        />
                        <rect
                          x={a.x}
                          y={ly - 3.6}
                          width={bw}
                          height={4.2}
                          fill="#B24520"
                        />
                        <text
                          x={a.x + 1.3}
                          y={ly - 0.8}
                          fill="#FFFFFF"
                          fontSize="2.5"
                          fontFamily="IBM Plex Mono, monospace"
                          fontWeight="600"
                        >
                          {a.label}
                        </text>
                      </g>
                    )
                  })}
                  <g>
                    <rect
                      x={witness.x}
                      y={witness.y}
                      width={witness.w}
                      height={witness.h}
                      fill="rgba(22, 75, 57, 0.22)"
                      stroke="#34d399"
                      strokeWidth="0.85"
                    />
                    <rect
                      x={witnessLabelX}
                      y={witnessLabelY - 3.8}
                      width={witnessLabelW}
                      height={4.4}
                      fill="#164B39"
                    />
                    <text
                      x={witnessLabelX + 1.3}
                      y={witnessLabelY - 0.8}
                      fill="#FFFFFF"
                      fontSize="2.4"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="600"
                    >
                      {witness.label}
                    </text>
                  </g>
                </svg>
                <div className="vi-badge">
                  {showBoxes
                    ? "COMPILER VIEW · ANCHORS + WITNESS"
                    : "SOLVER VIEW · RAW IMAGE ONLY"}
                </div>
              </div>

              <div className="vi-thumbs">
                {SCENES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`vi-thumb${activeSceneIdx === idx ? " active" : ""}`}
                    onClick={() => setActiveSceneIdx(idx)}
                  >
                    <img src={item.img} alt={`Photo ${idx + 1}`} />
                    <span>{item.thumbLabel}</span>
                  </button>
                ))}
              </div>

              <div className="vi-meta-grid">
                <div className="vi-meta-cell">
                  <div className="vi-k">
                    {activeBranch === "b0" ? "BRANCH B₀" : "BRANCH B₁"} ·{" "}
                    {scene.id}
                  </div>
                  <div className="vi-q">{branchData.question}</div>
                  <div className="vi-pair">
                    <span>
                      Anchors: <strong>{branchData.anchorsText}</strong>
                    </span>
                    <span>
                      Supported <MathTex tex="W(I, q)" />:{" "}
                      <strong className="vals-c-green">
                        {branchData.witnessText}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="vi-meta-cell vi-coin-box">
                  <div className="vi-k">FAIR COIN COMMIT · STEP 1,480</div>
                  <div className="vi-coin-txt">
                    {coinState.pick === null ? (
                      <>
                        Actual run committed <MathTex tex="\theta_1" /> despite{" "}
                        <MathTex tex="U_0 > U_1" />.
                      </>
                    ) : coinState.pick === 0 ? (
                      <>
                        Flip #{coinState.flips}: coin selects{" "}
                        <MathTex tex="\theta_0" />.
                      </>
                    ) : (
                      <>
                        Flip #{coinState.flips}: coin selects{" "}
                        <MathTex tex="\theta_1" /> (keeps updates on-policy).
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className="vi-flip-btn"
                    onClick={flipCoin}
                  >
                    Flip fair coin
                  </button>
                </div>
              </div>
            </div>

            {/* Section: Results */}
            <h2 id="results">Benchmark Results</h2>

            <p>
              Across eleven standard multimodal benchmarks evaluated with
              deterministic parsers and no external answer judge, our curriculum
              raises Qwen3.5-9B&apos;s average accuracy from <code>75.58%</code>{" "}
              to <code>78.61%</code> (<code>+3.03</code> points, three-seed
              mean). The largest gains appear on spatial and general reasoning
              benchmarks such as CV-Bench (<code>+4.85</code>) and MMBench (
              <code>+4.80</code>).
            </p>
            <p>
              <strong>
                The curriculum transfers across six models, and its limits are
                honest.
              </strong>{" "}
              The same 851 compiled spatial questions improve Qwen2.5-VL-7B (
              <code>+2.88</code>) and Qwen3-VL-8B (<code>+2.60</code>), as well
              as InternVL3.5-8B (<code>+2.97</code>), LLaVA-OneVision-7B (
              <code>+3.83</code>), and Gemma3-12B-IT (<code>+3.76</code>).
              ChartQA sits outside the spatial object-relation grammar and
              barely moves (<code>+0.40</code>), confirming that gains track the
              evidence source rather than generic formatting drift.
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_results_dumbbell.svg")}
                alt="Figure 4: Eleven-benchmark gains for Qwen3.5-9B and average gains across six models"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_results_dumbbell.svg"),
                    alt: "Figure 4: Eleven-benchmark gains for Qwen3.5-9B and average gains across six models",
                  })
                }
              />
            </figure>

            {/* Wide Breakout Table 1 (expands into open right track, clear of left TOC) */}
            <div className="vals-breakout-table">
              <div className="vals-table-caption">
                <strong>Table 1.</strong> Qwen family across 11 benchmarks (mean
                &plusmn; SD over three seeds after 8,000 Solver updates, with
                Qwen3.5-9B thinking disabled).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table compact">
                  <thead>
                    <tr>
                      <th className="left">Model</th>
                      <th className="left">Method</th>
                      <th>MMMU</th>
                      <th>A-OKVQA</th>
                      <th>MMStar</th>
                      <th>MMBench</th>
                      <th>RWQA</th>
                      <th>AI2D</th>
                      <th>ChartQA</th>
                      <th>MathVista</th>
                      <th>POPE</th>
                      <th>HallB</th>
                      <th>CV-Bench</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td rowSpan={4} className="left">
                        <strong>Qwen2.5-VL-7B</strong>
                      </td>
                      <td className="left">Base</td>
                      <td>51.78</td>
                      <td>66.57</td>
                      <td>62.33</td>
                      <td>83.08</td>
                      <td>70.07</td>
                      <td>82.90</td>
                      <td>86.40</td>
                      <td>69.00</td>
                      <td>88.16</td>
                      <td>69.51</td>
                      <td>80.17</td>
                    </tr>
                    <tr>
                      <td className="left">
                        EvoLMM<sup>&dagger;</sup>
                      </td>
                      <td>52.01</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>69.9</td>
                      <td>83.41</td>
                      <td>86.70</td>
                      <td>70.52</td>
                      <td>88.4</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                    </tr>
                    <tr>
                      <td className="left">
                        VisPlay<sup>&dagger;</sup>
                      </td>
                      <td>38.27</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>69.67</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>
                        <strong>92.32</strong>
                      </td>
                      <td>&ndash;</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">Ours</td>
                      <td>
                        <strong>54.85</strong>
                        <span className="vals-sd">&plusmn;0.92</span>
                      </td>
                      <td>
                        <strong>68.95</strong>
                        <span className="vals-sd">&plusmn;0.37</span>
                      </td>
                      <td>
                        <strong>65.38</strong>
                        <span className="vals-sd">&plusmn;0.26</span>
                      </td>
                      <td>
                        <strong>87.54</strong>
                        <span className="vals-sd">&plusmn;0.47</span>
                      </td>
                      <td>
                        <strong>73.16</strong>
                        <span className="vals-sd">&plusmn;0.51</span>
                      </td>
                      <td>
                        <strong>85.40</strong>
                        <span className="vals-sd">&plusmn;0.11</span>
                      </td>
                      <td>
                        <strong>86.84</strong>
                        <span className="vals-sd">&plusmn;0.65</span>
                      </td>
                      <td>
                        <strong>72.27</strong>
                        <span className="vals-sd">&plusmn;0.29</span>
                      </td>
                      <td>
                        <strong>89.57</strong>
                        <span className="vals-sd">&plusmn;0.31</span>
                      </td>
                      <td>
                        72.84<span className="vals-sd">&plusmn;0.15</span>
                      </td>
                      <td>
                        <strong>84.87</strong>
                        <span className="vals-sd">&plusmn;0.26</span>
                      </td>
                    </tr>
                    <tr className="sep">
                      <td rowSpan={5} className="left">
                        <strong>Qwen3-VL-8B</strong>
                      </td>
                      <td className="left">Base</td>
                      <td>60.56</td>
                      <td>65.64</td>
                      <td>65.33</td>
                      <td>85.14</td>
                      <td>70.59</td>
                      <td>83.74</td>
                      <td>84.92</td>
                      <td>60.60</td>
                      <td>88.63</td>
                      <td>71.82</td>
                      <td>86.72</td>
                    </tr>
                    <tr>
                      <td className="left">
                        MM-Zero<sup>&#8225;</sup>
                      </td>
                      <td>61.22</td>
                      <td>65.61</td>
                      <td>64.93</td>
                      <td>84.97</td>
                      <td>69.67</td>
                      <td>83.74</td>
                      <td>84.24</td>
                      <td>62.30</td>
                      <td>88.32</td>
                      <td>70.98</td>
                      <td>86.63</td>
                    </tr>
                    <tr>
                      <td className="left">
                        CVPD<sup>&dagger;</sup>
                      </td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>86.10</td>
                      <td>71.07</td>
                      <td>84.63</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>88.27</td>
                    </tr>
                    <tr>
                      <td className="left">
                        VISE<sup>&dagger;</sup>
                      </td>
                      <td>52.69</td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                      <td>85.46</td>
                      <td>70.03</td>
                      <td>84.10</td>
                      <td>
                        <strong>85.41</strong>
                      </td>
                      <td>&ndash;</td>
                      <td>
                        <strong>90.32</strong>
                      </td>
                      <td>&ndash;</td>
                      <td>&ndash;</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">Ours</td>
                      <td>
                        <strong>63.81</strong>
                        <span className="vals-sd">&plusmn;1.40</span>
                      </td>
                      <td>
                        <strong>67.49</strong>
                        <span className="vals-sd">&plusmn;0.46</span>
                      </td>
                      <td>
                        <strong>68.33</strong>
                        <span className="vals-sd">&plusmn;0.29</span>
                      </td>
                      <td>
                        <strong>89.29</strong>
                        <span className="vals-sd">&plusmn;0.51</span>
                      </td>
                      <td>
                        <strong>72.98</strong>
                        <span className="vals-sd">&plusmn;0.28</span>
                      </td>
                      <td>
                        <strong>86.32</strong>
                        <span className="vals-sd">&plusmn;0.09</span>
                      </td>
                      <td>
                        85.24<span className="vals-sd">&plusmn;0.34</span>
                      </td>
                      <td>
                        <strong>62.93</strong>
                        <span className="vals-sd">&plusmn;0.32</span>
                      </td>
                      <td>
                        90.21<span className="vals-sd">&plusmn;0.27</span>
                      </td>
                      <td>
                        <strong>74.52</strong>
                        <span className="vals-sd">&plusmn;0.18</span>
                      </td>
                      <td>
                        <strong>91.22</strong>
                        <span className="vals-sd">&plusmn;0.33</span>
                      </td>
                    </tr>
                    <tr className="sep">
                      <td rowSpan={2} className="left">
                        <strong>Qwen3.5-9B</strong>
                      </td>
                      <td className="left">Base</td>
                      <td>64.11</td>
                      <td>64.50</td>
                      <td>70.87</td>
                      <td>83.51</td>
                      <td>75.56</td>
                      <td>85.36</td>
                      <td>86.12</td>
                      <td>53.80</td>
                      <td>89.28</td>
                      <td>72.13</td>
                      <td>86.16</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">Ours</td>
                      <td>
                        <strong>67.52</strong>
                        <span className="vals-sd">&plusmn;1.03</span>
                      </td>
                      <td>
                        <strong>66.69</strong>
                        <span className="vals-sd">&plusmn;0.51</span>
                      </td>
                      <td>
                        <strong>74.07</strong>
                        <span className="vals-sd">&plusmn;0.25</span>
                      </td>
                      <td>
                        <strong>88.31</strong>
                        <span className="vals-sd">&plusmn;0.42</span>
                      </td>
                      <td>
                        <strong>78.47</strong>
                        <span className="vals-sd">&plusmn;0.35</span>
                      </td>
                      <td>
                        <strong>88.01</strong>
                        <span className="vals-sd">&plusmn;0.08</span>
                      </td>
                      <td>
                        <strong>86.52</strong>
                        <span className="vals-sd">&plusmn;0.56</span>
                      </td>
                      <td>
                        <strong>57.93</strong>
                        <span className="vals-sd">&plusmn;0.30</span>
                      </td>
                      <td>
                        <strong>90.88</strong>
                        <span className="vals-sd">&plusmn;0.21</span>
                      </td>
                      <td>
                        <strong>75.29</strong>
                        <span className="vals-sd">&plusmn;0.18</span>
                      </td>
                      <td>
                        <strong>91.01</strong>
                        <span className="vals-sd">&plusmn;0.42</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="vals-table-foot">
                &dagger; Published scores under each paper&apos;s original
                protocol (not directly comparable). &#8225; Released MM-Zero
                round-5 checkpoint evaluated once with our pipeline.
              </div>
            </div>

            <div className="vals-table-block">
              <div className="vals-table-caption">
                <strong>Table 2.</strong> Additional model families (single
                seed, 8,000 Solver updates).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table">
                  <thead>
                    <tr>
                      <th className="left">Model</th>
                      <th>MMMU</th>
                      <th>MMStar</th>
                      <th>MMBench</th>
                      <th>RWQA</th>
                      <th>AI2D</th>
                      <th>MathVista</th>
                      <th>HallB</th>
                      <th>Avg.</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="left">InternVL3.5-8B</td>
                      <td>57.44</td>
                      <td>66.53</td>
                      <td>82.39</td>
                      <td>63.92</td>
                      <td>82.25</td>
                      <td>71.10</td>
                      <td>68.45</td>
                      <td>70.30</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">&emsp;+ Ours</td>
                      <td>
                        <strong>61.60</strong>
                      </td>
                      <td>
                        <strong>69.55</strong>
                      </td>
                      <td>
                        <strong>85.59</strong>
                      </td>
                      <td>
                        <strong>66.62</strong>
                      </td>
                      <td>
                        <strong>84.41</strong>
                      </td>
                      <td>
                        <strong>74.85</strong>
                      </td>
                      <td>
                        <strong>70.25</strong>
                      </td>
                      <td>
                        <strong>73.27</strong>
                      </td>
                    </tr>
                    <tr className="sep">
                      <td className="left">LLaVA-OneVision-7B</td>
                      <td>47.22</td>
                      <td>57.33</td>
                      <td>80.93</td>
                      <td>64.05</td>
                      <td>78.04</td>
                      <td>53.90</td>
                      <td>60.15</td>
                      <td>63.09</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">&emsp;+ Ours</td>
                      <td>
                        <strong>51.21</strong>
                      </td>
                      <td>
                        <strong>61.01</strong>
                      </td>
                      <td>
                        <strong>86.28</strong>
                      </td>
                      <td>
                        <strong>67.37</strong>
                      </td>
                      <td>
                        <strong>81.72</strong>
                      </td>
                      <td>
                        <strong>58.41</strong>
                      </td>
                      <td>
                        <strong>62.41</strong>
                      </td>
                      <td>
                        <strong>66.92</strong>
                      </td>
                    </tr>
                    <tr className="sep">
                      <td className="left">Gemma3-12B-IT</td>
                      <td>51.33</td>
                      <td>53.20</td>
                      <td>76.20</td>
                      <td>51.50</td>
                      <td>77.98</td>
                      <td>42.50</td>
                      <td>59.41</td>
                      <td>58.87</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">&emsp;+ Ours</td>
                      <td>
                        <strong>55.69</strong>
                      </td>
                      <td>
                        <strong>56.50</strong>
                      </td>
                      <td>
                        <strong>79.88</strong>
                      </td>
                      <td>
                        <strong>55.22</strong>
                      </td>
                      <td>
                        <strong>81.77</strong>
                      </td>
                      <td>
                        <strong>47.61</strong>
                      </td>
                      <td>
                        <strong>61.76</strong>
                      </td>
                      <td>
                        <strong>62.63</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section: Ablations & Controls */}
            <h2 id="mechanism">Ablations &amp; Mechanism Analysis</h2>

            <p>
              <strong>Evidence targets carry most of the weight.</strong> Over
              8,000 Solver updates on Qwen3.5-9B, agreement targets plateau near{" "}
              <code>72.41%</code> in-domain after just 500 updates. Switching
              the Solver target to detector-supported sets pushes in-domain
              accuracy to <code>84.63%</code> and raises the 11-benchmark
              average by <code>+2.43</code> points over agreement training (
              <code>78.61</code> vs. <code>76.18</code>).
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_dynamics.svg")}
                alt="Figure 5: In-domain learning curves over 8,000 Solver updates"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_dynamics.svg"),
                    alt: "Figure 5: In-domain learning curves over 8,000 Solver updates",
                  })
                }
              />
            </figure>

            <h3>Target vs. Credit Decomposition</h3>

            <p>
              <strong>Learning what to teach adds a real secondary gain.</strong>{" "}
              With evidence targets fixed, paired-progress credit adds{" "}
              <code>+1.30 &plusmn; 0.20</code> benchmark points (95% CI{" "}
              <code>[0.80, 1.80]</code>) and <code>+2.30 &plusmn; 0.90</code>{" "}
              paired in-domain points over a frozen Proposer. Entropy credit
              sits below a frozen Proposer at every single checkpoint.
            </p>

            <div className="vals-table-block">
              <div className="vals-table-caption">
                <strong>Table 3.</strong> Target vs. credit ablation on
                Qwen3.5-9B (3-seed mean after 8,000 Solver updates).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table">
                  <thead>
                    <tr>
                      <th className="left">Solver Target</th>
                      <th className="left">Proposer Credit</th>
                      <th>In-Domain</th>
                      <th>11-Bench Avg.</th>
                      <th>CV-Bench</th>
                      <th>MMBench</th>
                      <th>MathVista</th>
                      <th>POPE</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="left">Base model</td>
                      <td className="left">&ndash;</td>
                      <td>69.82</td>
                      <td>75.58</td>
                      <td>86.16</td>
                      <td>83.51</td>
                      <td>53.80</td>
                      <td>89.28</td>
                    </tr>
                    <tr className="sep">
                      <td className="left">Agreement</td>
                      <td className="left">Entropy (EvoLMM)</td>
                      <td>72.00</td>
                      <td>75.99</td>
                      <td>87.47</td>
                      <td>85.09</td>
                      <td>56.07</td>
                      <td>88.66</td>
                    </tr>
                    <tr>
                      <td className="left">Agreement</td>
                      <td className="left">Progress</td>
                      <td>72.41</td>
                      <td>76.18</td>
                      <td>87.78</td>
                      <td>85.34</td>
                      <td>55.90</td>
                      <td>88.87</td>
                    </tr>
                    <tr>
                      <td className="left">Evidence</td>
                      <td className="left">Frozen</td>
                      <td>82.29</td>
                      <td>77.31</td>
                      <td>88.81</td>
                      <td>86.31</td>
                      <td>56.83</td>
                      <td>89.86</td>
                    </tr>
                    <tr>
                      <td className="left">Evidence</td>
                      <td className="left">Uniform</td>
                      <td>82.16</td>
                      <td>77.19</td>
                      <td>88.64</td>
                      <td>86.18</td>
                      <td>56.73</td>
                      <td>89.79</td>
                    </tr>
                    <tr>
                      <td className="left">Evidence</td>
                      <td className="left">Entropy</td>
                      <td>80.90</td>
                      <td>77.21</td>
                      <td>88.58</td>
                      <td>86.36</td>
                      <td>56.67</td>
                      <td>89.74</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">Evidence</td>
                      <td className="left">Progress (Ours)</td>
                      <td>
                        <strong>84.63</strong>
                      </td>
                      <td>
                        <strong>78.61</strong>
                      </td>
                      <td>
                        <strong>91.01</strong>
                      </td>
                      <td>
                        <strong>88.31</strong>
                      </td>
                      <td>
                        <strong>57.93</strong>
                      </td>
                      <td>
                        <strong>90.88</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h3>Breaking Unanimous Errors, Menu Scaling &amp; Equal Compute</h3>

            <p>
              <strong>Why evidence targets break Solver bias.</strong> Across
              the 69 evaluation questions where all five base draws agree on the
              same wrong answer, RT-DETRv2 supports another answer on 44 items.
              There, agreement training repeats the wrong label 100% of the
              time, whereas evidence training corrects <code>36%</code> of
              responses (47 of 132 across three seeds). Although{" "}
              <code>10.9%</code> of detector-supported claims are false under
              COCO annotations, detector mistakes are largely decoupled from the
              Solver&apos;s own unanimous errors.
            </p>

            <figure className="vals-svg-fig">
              <img
                src={asset("assets/fig_two_teachers.svg")}
                alt="Figure 6: Unanimous error correction waffle, menu scaling, and equal wall-clock controls"
                className="vals-zoomable"
                onClick={() =>
                  setLightbox({
                    src: asset("assets/fig_two_teachers.svg"),
                    alt: "Figure 6: Unanimous error correction waffle, menu scaling, and equal wall-clock controls",
                  })
                }
              />
            </figure>

            <p>
              <strong>Larger candidate menus enlarge the Proposer&apos;s gain.</strong>{" "}
              Our main runs use compact menus of 2 to 4 verified questions per
              image. Expanding the nested menu on images with at least 7
              candidates leaves frozen selection flat near <code>82.3%</code>{" "}
              while steadily growing the learned Proposer&apos;s paired margin
              from <code>+2.21</code> to <code>+3.44</code> points.
            </p>

            <div className="vals-table-block">
              <div className="vals-table-caption">
                <strong>Table 4.</strong> Menu size scaling ablation on images
                with at least 7 verified candidates (3-seed mean &plusmn; SD).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table">
                  <thead>
                    <tr>
                      <th className="left">Candidates / Image</th>
                      <th>Frozen Proposer</th>
                      <th>Learned Proposer</th>
                      <th>Paired Gain</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="left">
                        <MathTex tex="N = 3" />
                      </td>
                      <td>82.36 &plusmn; 0.78</td>
                      <td>84.61 &plusmn; 1.27</td>
                      <td className="vals-c-green">+2.21 &plusmn; 0.60</td>
                    </tr>
                    <tr>
                      <td className="left">
                        <MathTex tex="N = 5" />
                      </td>
                      <td>82.42 &plusmn; 0.71</td>
                      <td>85.32 &plusmn; 1.12</td>
                      <td className="vals-c-green">+2.86 &plusmn; 0.49</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">
                        <MathTex tex="N = 7" />
                      </td>
                      <td>82.27 &plusmn; 0.90</td>
                      <td>
                        <strong>85.75 &plusmn; 1.30</strong>
                      </td>
                      <td className="vals-c-green">+3.44 &plusmn; 0.47</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <p>
              <strong>Not an artifact of extra compute.</strong> Doubling
              single-branch fine-tuning with a frozen Proposer to 16,000
              committed updates matches our total wall-clock time (
              <code>84.4 h</code> vs. <code>85.6 h</code>), yet adds only{" "}
              <code>+0.52</code> in-domain and <code>+0.11</code> benchmark
              points. Paired-progress credit stays clearly ahead at equal
              wall-clock compute.
            </p>

            <div className="vals-table-block">
              <div className="vals-table-caption">
                <strong>Table 5.</strong> Equal wall-clock compute control on
                Qwen3.5-9B (3-seed mean).
              </div>
              <div className="vals-table-scroll">
                <table className="vals-table">
                  <thead>
                    <tr>
                      <th className="left">Training Arm</th>
                      <th>Updates</th>
                      <th>Wall-Clock</th>
                      <th>In-Domain</th>
                      <th>11-Bench Avg.</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="left">Single-branch, frozen</td>
                      <td>8,000</td>
                      <td>42.2 h</td>
                      <td>82.15</td>
                      <td>77.26</td>
                    </tr>
                    <tr>
                      <td className="left">Single-branch, frozen</td>
                      <td>16,000</td>
                      <td>84.4 h</td>
                      <td>82.67</td>
                      <td>77.37</td>
                    </tr>
                    <tr className="ours-row">
                      <td className="left">Ours (paired progress)</td>
                      <td>8,000</td>
                      <td>85.6 h</td>
                      <td>
                        <strong>84.63</strong>
                      </td>
                      <td>
                        <strong>78.61</strong>
                      </td>
                    </tr>
                    <tr className="sep">
                      <td colSpan={3} className="left">
                        <strong>Ours &minus; single-branch 16k (paired)</strong>
                      </td>
                      <td className="vals-c-green">+1.92 &plusmn; 0.38</td>
                      <td className="vals-c-green">+1.24 &plusmn; 0.12</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <h3>What the Proposer Learns &amp; Fresh-Probe Generalization</h3>

            <p>
              <strong>
                The learned Proposer shifts toward harder, two-anchor questions
                where the Solver currently misses.
              </strong>{" "}
              Compared to a frozen Proposer, learned selection raises two-anchor
              questions from <code>39.37%</code> to <code>45.81%</code>, cuts
              reliance on the top-4 frequent anchors from <code>54.92%</code> to{" "}
              <code>47.29%</code>, and increases selection of questions the
              Solver misses (<MathTex tex="a \notin W" />) from{" "}
              <code>15.31%</code> to <code>23.74%</code>. Most of the
              Proposer&apos;s gain transfers to 758 completely fresh probes from
              107 unseen images (<code>+2.07 &plusmn; 0.65</code> paired), while
              the narrower margin relative to the 64 reward probes (
              <code>+3.65 &plusmn; 0.90</code>) transparently reveals mild probe
              overfitting.
            </p>

            <div className="vals-two-tables">
              <div className="vals-table-block">
                <div className="vals-table-caption">
                  <strong>Table S10.</strong> Question selection profile (%).
                </div>
                <div className="vals-table-scroll">
                  <table className="vals-table compact">
                    <thead>
                      <tr>
                        <th className="left">Question Property</th>
                        <th>Menus</th>
                        <th>Frozen</th>
                        <th>Learned</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="left">Two named anchors</td>
                        <td>38.90</td>
                        <td>39.37</td>
                        <td className="vals-c-green">45.81</td>
                      </tr>
                      <tr>
                        <td className="left">Top-4 frequent anchors</td>
                        <td>55.46</td>
                        <td>54.92</td>
                        <td className="vals-c-green">47.29</td>
                      </tr>
                      <tr>
                        <td className="left">
                          Multiple (<MathTex tex="|W| > 1" />)
                        </td>
                        <td>8.81</td>
                        <td>9.06</td>
                        <td>7.64</td>
                      </tr>
                      <tr className="ours-row">
                        <td className="left">
                          Solver misses (<MathTex tex="a \notin W" />)
                        </td>
                        <td>&ndash;</td>
                        <td>15.31</td>
                        <td>
                          <strong>23.74</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="vals-table-block">
                <div className="vals-table-caption">
                  <strong>Table S11.</strong> Fresh probe generalization (8k).
                </div>
                <div className="vals-table-scroll">
                  <table className="vals-table compact">
                    <thead>
                      <tr>
                        <th className="left">Arm</th>
                        <th>64 Reward</th>
                        <th>758 Fresh</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="left">Frozen Proposer</td>
                        <td>82.81 &plusmn; 1.56</td>
                        <td>81.97 &plusmn; 0.59</td>
                      </tr>
                      <tr className="ours-row">
                        <td className="left">Ours (progress)</td>
                        <td>
                          <strong>86.46 &plusmn; 0.90</strong>
                        </td>
                        <td>
                          <strong>84.04 &plusmn; 0.87</strong>
                        </td>
                      </tr>
                      <tr className="sep">
                        <td className="left">Ours &minus; frozen</td>
                        <td className="vals-c-green">+3.65 &plusmn; 0.90</td>
                        <td className="vals-c-green">+2.07 &plusmn; 0.65</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Section: Qualitative */}
            <h2 id="examples">Before and After Grounded Training</h2>

            <p>
              Representative Qwen3.5-9B predictions after 5,000 updates
              (consistent across all six trained runs). The curriculum teaches
              2D object relations directly, transfers to relative distance,
              depth, and counting, leaves out-of-grammar ChartQA largely
              untouched, and still makes occasional errors.
            </p>

            <div className="vals-qual-filters">
              {(
                [
                  { key: "all", label: "All (11)" },
                  { key: "spatial", label: "Spatial & Depth (5)" },
                  { key: "count", label: "Counting & Size (4)" },
                  { key: "limits", label: "Unchanged & Failure (2)" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`vals-qf-btn${qualFilter === tab.key ? " active" : ""}`}
                  onClick={() => setQualFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="vals-qual-grid">
              {visibleQualItems.map((item) => (
                <article key={item.img} className="vals-q-item">
                  <img
                    src={item.img}
                    alt={item.alt}
                    className="vals-zoomable"
                    onClick={() =>
                      setLightbox({ src: item.img, alt: item.alt })
                    }
                  />
                  <div className="vals-q-meta">{item.meta}</div>
                  <div className="vals-q-text">{item.question}</div>
                  <div className="vals-q-ans">
                    <span
                      className={item.baseGood ? "vals-q-good" : "vals-q-bad"}
                    >
                      {item.baseText}
                    </span>{" "}
                    &rarr;{" "}
                    <span
                      className={item.oursGood ? "vals-q-good" : "vals-q-bad"}
                    >
                      {item.oursText}
                    </span>
                    {item.note ? (
                      <>
                        {" "}
                        <span className="vals-q-note">{item.note}</span>
                      </>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>

            {/* Section: Citation */}
            <h2 id="citation">Citation</h2>

            <div className="vals-bibtex-box">
              <button
                type="button"
                className={`vals-copy-btn${copied ? " copied" : ""}`}
                onClick={copyBibtex}
              >
                {copied ? "Copied!" : "Copy BibTeX"}
              </button>
              <pre>{BIBTEX}</pre>
            </div>

            <footer className="vals-article-footer">
              <div>
                <strong>What to Trust, What to Learn</strong> · ICLR 2027
              </div>
              <div className="vals-footer-links footer-links">
                <a
                  href="https://arxiv.org/abs/2612.29446"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  arXiv
                </a>
                <span>·</span>
                <a
                  href="https://github.com/mbzuai-oryx/Grounded-Self-Evolving-Curriculum"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <span>·</span>
                <a
                  href="https://huggingface.co/Ritesh-hf/Grounded-Self-Evolving-Curriculum"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hugging Face
                </a>
                <span>·</span>
                <a href="mailto:Ritesh.Thawkar@mbzuai.ac.ae">Contact</a>
              </div>
            </footer>
          </article>
        </main>
      </div>

      {/* Zoom Lightbox */}
      {lightbox ? (
        <div
          className="vals-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed figure"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="vals-lb-close"
            aria-label="Close"
            onClick={() => setLightbox(null)}
          >
            &times;
          </button>
          <img src={lightbox.src} alt={lightbox.alt} />
        </div>
      ) : null}
    </div>
  )
}
