import { mountAvatar, type AvatarBinding } from '@palmui/cards'
import { example, json, type NativeExample } from './nativeExampleFactory'
import { glyph } from './nativeGlyphs'
import type { PlaygroundValues, PropValue } from './types'

type Translate = (message: string) => string
const tones = ['white', 'accent', 'green', 'yellow', 'red', 'blue'] as const
const text = (values: PlaygroundValues, key: string) => typeof values[key] === 'string' ? String(values[key]) : ''

function cardOptions(values: PlaygroundValues, t: Translate) {
  return {
    title: text(values, 'title'),
    description: text(values, 'description'),
    badge: text(values, 'badge'),
    action: text(values, 'action'),
    followingLabel: t('Отслеживается'),
    tone: tones.find(tone => tone === values.tone) ?? 'accent',
    following: values.following === true,
    showAvatar: values.showAvatar === true,
  }
}
type CardOptions = ReturnType<typeof cardOptions>

const markup = '<article class="palm-ui-card playground-card"><div class="preview-card-heading" data-demo="heading"><span class="palm-ui-badge palm-ui-badge--tone" data-demo="badge"></span></div><h2 data-demo="title"></h2><p data-demo="description"></p><button class="palm-ui-button" type="button" data-demo="action"><span class="palm-ui-button__content" data-demo="content"></span></button></article>'
const icons = { following: glyph('check', 16), idle: glyph('plus', 16) }
const demoCss = '.playground-card { max-width: 360px; padding: 24px; width: 100%; }\n.preview-card-heading { display: flex; justify-content: space-between; align-items: center; }\n.playground-card h2 { font-size: var(--palm-font-size-lg); margin: 20px 0 8px; }\n.playground-card p { color: var(--palm-color-text-muted); font-size: var(--palm-font-size-sm); margin: 0 0 24px; }'

/** Cards is a composition of CSS primitives and the independent Avatar binding. */
export function nativeCardExample(values: PlaygroundValues, t: Translate, onUpdate: (key: string, value: PropValue) => void): NativeExample {
  let options = cardOptions(values, t)
  let render: ((next: CardOptions) => void) | undefined
  const source = [
    '// The layout rules are demo-only; components use the shared Palm UI CSS.',
    'const style = document.createElement("style")',
    'style.textContent = ' + json(demoCss),
    'root.append(style)',
    'const options = ' + json(options),
    'const icons = ' + json(icons),
    'const badge = el("badge"), button = el("action"), content = el("content")',
    'el("title").textContent = options.title',
    'el("description").textContent = options.description',
    'badge.textContent = options.badge',
    'badge.classList.add("palm-ui-tone--" + options.tone)',
    'const avatar = options.showAvatar ? mountAvatar(el("heading"), { name: "Palm UI" }) : undefined',
    'if (avatar) { avatar.element.setAttribute("aria-hidden", "true"); el("heading").prepend(avatar.element) }',
    'function renderAction() {',
    '  button.className = "palm-ui-button palm-ui-button--" + (options.following ? "secondary" : "primary")',
    '  content.innerHTML = options.following ? icons.following : icons.idle',
    '  content.append(document.createTextNode(options.following ? options.followingLabel : options.action))',
    '}',
    'function toggle() { options.following = !options.following; renderAction() }',
    'button.addEventListener("click", toggle)',
    'renderAction()',
    'function destroy() { button.removeEventListener("click", toggle); avatar?.destroy(); button.closest("article")?.remove(); style.remove() }',
  ].join('\n')
  return {
    ...example('cards', ['mountAvatar'], markup, source, (root, el) => {
      const heading = el('heading'), badge = el('badge'), title = el('title'), description = el('description')
      const button = el<HTMLButtonElement>('action'), content = el('content')
      const label = root.ownerDocument.createTextNode('')
      let avatar: AvatarBinding | undefined
      let previousFollowing: boolean | undefined
      let previousTone: CardOptions['tone'] | undefined
      render = next => {
        options = next
        title.textContent = next.title
        description.textContent = next.description
        badge.textContent = next.badge
        if (previousTone !== next.tone) {
          if (previousTone) badge.classList.remove('palm-ui-tone--' + previousTone)
          badge.classList.add('palm-ui-tone--' + next.tone)
          previousTone = next.tone
        }
        if (next.showAvatar && !avatar) {
          avatar = mountAvatar(heading, { name: 'Palm UI' })
          avatar.element.setAttribute('aria-hidden', 'true')
          heading.prepend(avatar.element)
        } else if (!next.showAvatar && avatar) {
          avatar.destroy()
          avatar = undefined
        }
        if (previousFollowing !== next.following) {
          button.className = 'palm-ui-button palm-ui-button--' + (next.following ? 'secondary' : 'primary')
          // Constant trusted SVG geometry only; all user strings use text nodes.
          content.innerHTML = next.following ? icons.following : icons.idle
          content.append(label)
          previousFollowing = next.following
        }
        label.data = next.following ? next.followingLabel : next.action
      }
      function toggle() {
        const following = !options.following
        render?.({ ...options, following })
        onUpdate('following', following)
      }
      button.addEventListener('click', toggle)
      render(options)
      return () => {
        render = undefined
        button.removeEventListener('click', toggle)
        avatar?.destroy()
        avatar = undefined
        button.closest('article')?.remove()
      }
    }),
    update(next, translate) { render?.(cardOptions(next, translate)) },
  }
}
