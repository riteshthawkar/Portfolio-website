import type { Metadata } from "next"

import { GroundedCurriculumPost } from "@/components/blog/grounded-curriculum-post"
import { Footer } from "@/components/footer"
import { Nav } from "@/components/nav"

export const metadata: Metadata = {
  title:
    "What to Trust, What to Learn: A Grounded Learning Curriculum [ICLR 2027] | Ritesh Thawkar",
  description:
    "A Grounded Learning Curriculum for Self-Evolving Large Multimodal Models separating what to trust (detector-supported answer sets) from what to learn (paired-progress credit).",
}

export default function GroundedCurriculumBlogPage() {
  return (
    <>
      <Nav />
      <GroundedCurriculumPost />
      <Footer />
    </>
  )
}
