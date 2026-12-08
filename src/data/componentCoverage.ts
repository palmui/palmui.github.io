/**
 * Public Vue exports that intentionally share a gallery route with a parent
 * component (or use a different display name). Ordinary standalone components
 * resolve by their catalog title. This registry is checked against the installed
 * package exports rather than treating the catalog as its own source of truth.
 */
export const componentAliases: Readonly<Record<string, string>> = {
  "Badge": "feedback",
  "Switch": "switcher",
  "Field": "fields",
  "CalendarDatePicker": "date-picker",
  "ModalProvider": "overlays",
  "NavMenuPanel": "top-menu",
  "SelectOption": "select",
  "SelectGroup": "select",
  "SelectCascadePanel": "select",
  "BreadcrumbList": "breadcrumb",
  "BreadcrumbItem": "breadcrumb",
  "BreadcrumbLink": "breadcrumb",
  "BreadcrumbPage": "breadcrumb",
  "BreadcrumbSeparator": "breadcrumb",
  "BreadcrumbEllipsis": "breadcrumb"
}

export const engineCoverage = {
  "mention-input": {
    "vue": "@palmui/vue-forms",
    "hook": "useMentionInput",
    "native": "@palmui/forms/mention",
    "binding": "mountMentionInput",
    "engine": "@shelamkoff/mentionjs",
    "css": "@palmui/forms/mention-input.css",
    "docs": "mention-input.md"
  },
  "audio-player": {
    "vue": "@palmui/vue-media",
    "hook": "usePalmAudioPlayer",
    "native": "@palmui/media/audio",
    "binding": "mountPalmAudioPlayer",
    "engine": "@shelamkoff/audio",
    "css": "@palmui/media/audio-player.css",
    "docs": "audio-player.md"
  },
  "notifications": {
    "vue": "@palmui/vue-feedback",
    "hook": "usePalmNotifier",
    "native": "@palmui/feedback/notifications",
    "binding": "createPalmNotifier",
    "engine": "notifys",
    "css": "@palmui/feedback/notifications.css",
    "docs": "notifications.md"
  }
} as const
