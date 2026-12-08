import type { PlaygroundValues } from './types'
import { audioViewOptions, mentionDelay, mentionMode, mentionTrigger, notificationOptions, notificationPosition, notificationTone } from './engineOptions'

const styles = "import '@palmui/tokens/palm.css'\nimport '@palmui/styles/index.css'\n"
const js = (value: unknown) => JSON.stringify(value, null, 2).replace(/</g, '\\u003c')
const sfc = (script: string, template: string) => '<script setup lang="ts">\n' + styles + script + '\n</script>\n\n<template>\n' + template + '\n</template>\n'

export function engineExampleCode(id: string, values: PlaygroundValues, renderer: 'vue' | 'vanilla'): string | undefined {
  if (id === 'mention-input') {
    const imports = "import MentionJS from '@shelamkoff/mentionjs'\nimport '@shelamkoff/mentionjs/dist/mention.min.css'\nimport '@palmui/forms/mention-input.css'\n"
    const config = 'const users = [{ id: 1, name: "Alex Morgan" }, { id: 2, name: "Sam Lee" }]\n' +
      'const options = { trigger: ' + js(mentionTrigger(values)) + ', debounceDelay: ' + mentionDelay(values) + ', allowSpacesInQuery: ' + (values.allowSpacesInQuery === true) +
      ', searchFunction: async query => users.filter(user => user.name.toLowerCase().includes(query.toLowerCase())) }\n'
    const element = mentionMode(values) === 'contenteditable' ? '<div ref="editor" class="palm-ui-input palm-ui-mention-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Mention input"></div>' : '<textarea ref="editor" class="palm-ui-input" aria-label="Mention input" rows="4" />'
    if (renderer === 'vue') return sfc("import { useTemplateRef } from 'vue'\nimport { useMentionInput } from '@palmui/vue-forms'\n" + imports + config.replace('const options =', 'const options: MentionJS.MentionJSOptions =') +
      "const editor = useTemplateRef<HTMLElement>('editor')\nconst mention = useMentionInput(editor, (el, opts: MentionJS.MentionJSOptions) => new MentionJS(el, opts), options)\n", '  ' + element)
    return styles + imports + "import { mountMentionInput } from '@palmui/forms/mention'\n" + config +
      "const editor = document.createElement(" + js(mentionMode(values) === 'textarea' ? 'textarea' : 'div') + ")\n" +
      (mentionMode(values) === 'contenteditable' ? "editor.contentEditable = 'true'\neditor.className = 'palm-ui-input palm-ui-mention-editor'\neditor.setAttribute('role', 'textbox')\neditor.setAttribute('aria-multiline', 'true')\n" : "editor.className = 'palm-ui-input'\neditor.rows = 4\n") +
      "editor.setAttribute('aria-label', 'Mention input')\ndocument.body.append(editor)\nconst binding = mountMentionInput(editor, (el, opts) => new MentionJS(el, opts), options)\n// On teardown: binding.destroy(); editor.remove()\n"
  }
  if (id === 'audio-player') {
    const imports = "import { createAudioPlayer, Playlist } from '@shelamkoff/audio'\nimport { mountAudioPlayer } from '@shelamkoff/audio/view'\nimport '@shelamkoff/audio/styles.css'\nimport '@palmui/media/audio-player.css'\n"
    const setup = "// Replace with your own audio file URLs.\nconst player = createAudioPlayer({ playlist: new Playlist([{ id: 'one', src: '/audio/track.wav', title: 'Track one' }]) })\n"
    const config = js(audioViewOptions(values))
    if (renderer === 'vue') return sfc("import { onMounted, onScopeDispose, shallowRef, useTemplateRef } from 'vue'\nimport { usePalmAudioPlayer } from '@palmui/vue-media'\n" + imports +
      "const player = shallowRef<ReturnType<typeof createAudioPlayer> | null>(null)\nconst holder = useTemplateRef<HTMLDivElement>('holder')\nconst options = " + config + " as const\nusePalmAudioPlayer(holder, player, (el, source, opts) => { if (!source) throw new Error('Missing player'); return mountAudioPlayer(el, source, opts) }, options)\nonMounted(() => { player.value = createAudioPlayer({ playlist: new Playlist([{ id: 'one', src: '/audio/track.wav', title: 'Track one' }]) }) })\nonScopeDispose(() => player.value?.destroy())", '  <div v-if="player" ref="holder" />')
    return styles + imports + "import { mountPalmAudioPlayer } from '@palmui/media/audio'\n" + setup +
      "const holder = document.createElement('div')\ndocument.body.append(holder)\nconst binding = mountPalmAudioPlayer(holder, player, mountAudioPlayer, " + config + ")\n// On teardown: binding.destroy(); player.destroy(); holder.remove()\n"
  }
  if (id === 'notifications') {
    const imports = "import { Notifier } from 'notifys'\nimport 'notifys/style.css'\nimport '@palmui/feedback/notifications.css'\n"
    const position = js(notificationPosition(values)), tone = js(notificationTone(values)), options = js(notificationOptions(values))
    if (renderer === 'vue') return sfc("import { usePalmNotifier } from '@palmui/vue-feedback'\n" + imports +
      'const notifier = usePalmNotifier(() => new Notifier(' + position + '))\nconst show = () => notifier.value?.show(' + tone + ', ' + options + ')\n', '  <button type="button" class="palm-ui-button palm-ui-button--primary" @click="show">Show notification</button>')
    return styles + imports + "import { createPalmNotifier } from '@palmui/feedback/notifications'\n" +
      'const notifier = createPalmNotifier(new Notifier(' + position + '))\n' +
      'notifier.show(' + tone + ', ' + options + ')\n// On teardown: notifier.destroy()\n'
  }
}
