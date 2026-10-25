import { Children, cloneElement, Fragment, isValidElement, type CSSProperties, type ReactNode } from "react"

// Splits text into words (keeping <em>, <br> and other markup) so each word can pour into place,
// one after another, when its section module scrolls into view (see .pour-word in globals.css).
// `start` (s) delays the first word; `step` (s) is the gap between words.
export function Pour({ children, start = 0.35, step = 0.07 }: { children: ReactNode; start?: number; step?: number }) {
  let index = 0
  const split = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (typeof child === "string") {
        return child.split(/(\s+)/).map((part, k) =>
          part.trim() ? (
            <span key={k} className="pour-word" style={{ "--i": index++ } as CSSProperties}>{part}</span>
          ) : (
            <Fragment key={k}>{part}</Fragment>
          ),
        )
      }
      if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
        return cloneElement(child, undefined, split(child.props.children))
      }
      return child
    })

  return (
    <span className="pour" style={{ "--pour-start": `${start}s`, "--pour-step": `${step}s` } as CSSProperties}>
      {split(children)}
    </span>
  )
}
