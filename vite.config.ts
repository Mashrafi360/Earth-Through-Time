import react from '@vitejs/plugin-react'
import { defineConfig, type CSSOptions } from 'vite'

type Plugin = NonNullable<
  Exclude<NonNullable<CSSOptions['postcss']>, string>['plugins']
>[number]
// On a phone the last thing touched counts as hovered, so it would stay lit
// after a tap. Whatever a style sheet says about :hover is kept for pointers
// that really hover. Written once here, it holds for every rule.
const hover: Plugin = {
  postcssPlugin: 'hover',
  Once(root, { AtRule }) {
    root.walkRules(/:hover/, (rule) => {
      for (let up = rule.parent; up; up = up.parent as typeof up)
        if (up.type === 'atrule' && /\(hover/.test((up as never)['params']))
          return
      const [hovers, others] = [true, false].map((x) =>
        rule.selectors.filter((s) => s.includes(':hover') === x),
      )
      // :is(:hover, :focus-visible) still answers to the keyboard.
      others.push(
        ...hovers
          .filter((s) => /:is\([^)]*:hover/.test(s))
          .map((s) => s.replace(':hover', ':not(*)')),
      )
      const media = new AtRule({ name: 'media', params: '(hover: hover)' })
      media.append(rule.clone({ selectors: hovers }))
      rule.after(media)
      if (others.length) rule.selectors = others
      else rule.remove()
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [hover] } },
})
