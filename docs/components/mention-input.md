# MentionInput

[Demo](https://palmui.github.io/#mention-input) · [MentionJS](https://github.com/Shelamkoff/mentionjs) · [Vanilla adapter](https://github.com/palmui/forms) · [Vue adapter](https://github.com/palmui/vue/tree/main/packages/forms)

Install the independent MentionJS 2.x engine, then import its CSS and `@palmui/forms/mention-input.css`. Use `mountMentionInput(element, create, options)` or Vue's `useMentionInput`. Both accept textarea and contenteditable elements. The search provider, keyboard navigation, selection and mention offsets remain owned by MentionJS. Apply Palm tokens at the document root for the body-level dropdown. Destroy the native binding on teardown; Vue does this automatically.
