import katex from "katex"
import "katex/dist/katex.min.css"

interface MathTexProps {
  tex: string
  display?: boolean
}

export function MathTex({ tex, display = false }: MathTexProps) {
  const html = katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: false,
  })

  if (display) {
    return (
      <div
        className="vals-eq-block"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    )
  }

  return (
    <span
      className="vals-inline-math"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
