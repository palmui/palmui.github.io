# Palm UI

The component gallery, documentation and playground for Palm UI, hosted at https://palmui.github.io/ (organization root, no project base path).

## Architecture at a glance

The catalog currently has **69 interactive entries with both Vue and Vanilla playgrounds**, plus Color system and Typography. This is renderer availability, not a claim that every optional control or visual state has perfect parity. Renderer-specific unsupported controls remain explicitly tracked in `nativeSupport.ts`.

| Layer | Package owners |
| --- | --- |
| Tokens and visual primitives | `@palmui/tokens`, `@palmui/styles` |
| Shared runtime | `@palmui/core`, `@palmui/modal` |
| Independent component families | Forms, Select, Popover, Navigation, Disclosure, Choice, Slider, Upload, Table, Filters, Feedback, Cards, Date Picker, Booking, Color Picker, Carousel, Media |
| Vue adapters | `@palmui/vue-*` packages in the [Vue workspace](https://github.com/palmui/vue) |
| Gallery | This repository: examples, documentation, theme inspector and tests |

The extraction check rejects copied Vue implementations and retired files. The browser suite verifies native routes and public-package code examples across the interactive catalog. Package CI and production-gallery visual parity are separate acceptance gates. The migration notes below record incremental milestones rather than remaining work.

## Development

Requires Git, Node.js 24 and npm. Until the separate packages are published on npm, install the exact public package revisions:

```sh
npm run bootstrap
npm run dev
npm run build
npx playwright install chromium
npm test
```

The bootstrap script fetches only pinned **public** repositories, builds their npm archives, installs them into the gallery, and removes its temporary checkout. It never uses the private source repository or modifies it. The exact Carousel, ColorPicker and DatePicker engine archives are retained by their independent public packages. Bootstrap copies the archives from their pinned repositories, not from the gallery. The calendar fixture in Filters remains byte-identical for its standalone tests.

## Structure and migration

- `src/`: original Vue gallery, navigation, component catalog, theme controls, playground and code generation.
- `docs/components/`: component API documents; the build publishes these alongside the root application.
- `styles/`: gallery-only toast styling; component styles are owned by public packages.
- `public/`: original replacement SVG artwork and demo assets.
- `e2e/`: production-build smoke and catalog tests for desktop/mobile.
- `scripts/bootstrap.mjs`: pinned dependency bootstrap.

Tokens and shared presentation CSS come from `@palmui/tokens` and `@palmui/styles`. Modal, Drawer and ModalProvider come from `@palmui/vue-modal`; native behavior and modal styles come from `@palmui/modal`. The modal and drawer playgrounds support both Vue and Vanilla JS, including native service rendering and matching standalone code examples. Avatar, AvatarGroup, Badge, Progress, Spinner, Button, IconButton and Breadcrumb come from `@palmui/vue-primitives`; their gallery files are import-only compatibility bridges. The shared CSS package also owns the full button motion contract. All Vue component files under `src/components/ui/` are now compatibility bridges to public packages. The gallery owns demo composition, not the component implementations. Do not copy migrated implementations back into the gallery.

The original hash routes are retained. The root `index.html` is the Vite entry; GitHub Actions publishes `dist/index.html` and assets at the root of the organization site. See [third-party notices](THIRD_PARTY_NOTICES.md) for asset and dependency provenance. The original third-party photographs and poster images are not republished; local illustrations replace them. External video embeds remain provider-hosted. Full visual equivalence to the original and the complete original per-component regression suite require follow-up verification.

## Deployment

GitHub Pages must use the GitHub Actions source in repository Settings → Pages. The workflow builds and tests the production site before publishing. No private checkout credentials or npm publishing token is needed.

Forms, popup and select styles now come from the independent public packages. Field, Input, InputGroup, NumberInput and CurrencyInput use `@palmui/vue-forms`, Popover/DropdownMenu/Tooltip use `@palmui/vue-popover`, and Select uses `@palmui/vue-select`. EmailInput, PhoneInput, OtpInput and PasswordInput are also supplied by `@palmui/vue-forms`, using the independent email/phone/OTP/password algorithms. Password scoring runs locally in the packaged worker. The gallery retains import-only bridges for existing local consumers.

Navigation, disclosure, choice and slider now use their independent packages and corresponding Vue adapters. SearchInput is supplied by `@palmui/vue-forms`. Gallery-local entry points remain import-only bridges, and the extracted styles are loaded directly from the independent packages.

The playgrounds for Tabs, Pagination, TreeView, NavMenu, Accordion, Collapsible, ChoiceChips, CategoryScroller, RatingPicker, TonePicker and Slider now have a Vanilla JS renderer. Its code tab emits native imports and the actual demo markup. Unsupported Vue-only controls are hidden; changing inspector settings remounts the native example. Native TreeView is static and native NavMenu demonstrates individual disclosure popovers, not the mobile Drawer.

Select, DropdownMenu, Popover and Tooltip now also have an independent Vanilla JS playground and generated examples. Unsupported Vue-only controls are hidden for that renderer. Select uses the same sample datasets and cancellable pagination. The native examples maintain their own DOM state between inspector edits.

Native NavMenu now supports container-responsive inline and modal Drawer layouts through the shared navigation and modal packages. Both TreeView renderers have optional lazy-loading and virtual-window demo scenarios. Their generated code includes AbortSignal handling and the virtual height configuration.

The native forms playgrounds cover OTP, Email, Phone, Currency and Password, using caller-owned HTML markup and the same independent bindings as standalone examples. Native country/domain selection uses HTML select; email suggestions use datalist. Password text remains local to the preview and is not included in the generated code or URL. The native examples expose only supported inspector controls.

Native interaction callbacks synchronize supported inspector values and URL parameters without rebuilding the active input, slider drag or focus target. External configuration changes still remount the demo. ChoiceChips uses the shared animation engine in both renderers.

Native Tabs and Pagination expose their animation controls and use shared navigation motion. The native examples mirror the interactive tab content, compact pagination icons, choice marks and elastic slider grid. Tabs keep the same panel and switch DOM when switching sections.

## Renderer visual parity audit

The production Playwright suite compares Vue/Vanilla component/variant pairs under eight theme profiles, using both the desktop and mobile browser projects. Profiles cover every gallery theme, both densities, all four radius options, page/card surfaces and all three preview widths. `e2e/visual-parity.spec.ts` records per-control geometry, computed CSS, selection attributes and document overflow in `parity.json`; representative paired PNG screenshots are saved to the `visual-parity` Actions artifact. Missing controls, document overflow and measured style or geometry differences are test failures. Exact differences are logged as `PARITY_DIFF`; screenshot pixels remain diagnostic. Width comparisons are omitted where content or intentional renderer differences make direct comparisons misleading.

Visual parity follow-up: compare visible select frames, not a transparent hitbox in one renderer and the surface in the other. The audit now checks loaded image assets, TreeView search input geometry and select surface parity as explicit gates. The counter grid CSS test checks both gradient layers. Native TreeView uses the independent package's search/status binding; range summaries use the locale's Intl.NumberFormat.formatRange where supported.

Visual parity artifacts include exact RGBA pixel counts and mean channel differences for every captured screenshot pair. Different image dimensions are reported separately instead of scaling or cropping the results. The browser decodes the captured PNGs; there is no separate runtime image-diff dependency. These metrics are diagnostic and do not claim that every visual state is identical.

Upload, Table and Feedback renderers now use public Vue adapters and independent styles. DataFilters uses the independent `@palmui/vue-filters` editor, `@palmui/filters` expression and presentation model, and the shared calendar adapter.

Native demo glyphs use the matching Tabler outline geometry (see THIRD_PARTY_NOTICES.md). Measured geometry and style parity is now a regression gate for all scenarios; the matrix also covers the settings and history tab content. Screenshot pixel differences remain diagnostic, rather than a blanket pixel-perfect assertion.

All three upload playgrounds now support independent Vanilla JS. Inspector and language changes update the mounted binding without discarding selected files, preview URLs or active transfers. The native source contains the demo transport and standalone package imports.

Table now has a native staff-table playground with independent sorting, visible-page selection, row menus, bulk actions, filters and modal editing. The JavaScript example uses the same application demo implementation as the preview, with public package imports and demo-specific layout styles.

The tab parity matrix also compares the horizontal viewport scroll position. Active tabs reveal themselves at model changes and viewport resize in both renderers through the common `@palmui/navigation` helper. A production regression test narrows the preview, checks that the active tab is fully visible, and checks that the surrounding page has not scrolled horizontally.

The complete DataFilters editor is now an independent Vue package. The existing calendar archive remains a byte-identical compatibility fixture in `palmui/filters`; gallery bootstrap now takes it from `palmui/date-picker`. No gallery-local filter editor implementation remains.

DataFilters now includes a native JavaScript playground using @palmui/filters/dom and the same transaction reducer, schema, calendar adapter and sample dataset as Vue. Its generated code includes the actual independent demo, public package imports and demo-specific layout styles. Applied values persist when inspector settings change.

Visual parity follow-up: CountrySelect and staff Table examples use loaded SVG flag images from the installed flag-icons package in both renderers (Vite builds the asset map); generated Vanilla examples include the same flag provider and no Vue dependency. Staff search uses shared adornment tokens instead of a fixed 16px text offset. Selector, upload and table outline glyphs come from Tabler Icons. Regression tests cover empty location prefixes, keyboard clearing, image loading and search text/icon separation.

DataFilters uses matching Tabler outline paths and field-icon sizes (15px for chips, 16px for editors). The parity matrix measures each filter chip's dimensions and position relative to the preview, not just the add/open button. The interactive regression test also verifies the icon geometry after adding and removing a condition and when switching to facet mode.

Timeline and SetupChecklist now have native playgrounds on the public feedback bindings. Both use the same demo data, shared date/progress models, styling and Tabler glyphs. Inspector updates retain expansion and completed task IDs. Browser tests cover interactive state and the visual parity matrix includes timeline tracking/feed and checklist card scenarios.

CookieConsent and Tour use the optional @palmui/feedback/dialogs entry with the common Modal controller. Their native playgrounds support settings/draft cancellation, required-only consent, versioned storage, guided target highlighting, progress and keyboard navigation. The source tab uses public native imports. Browser tests cover the modal workflows; the visual matrix compares the consent banner and tour launcher in both renderers.

The visual parity matrix now opens CookieConsent settings with an optional category selected and Tour in both introductory/bar and anchored/dots states. Open-dialog comparisons measure actual viewport coordinates, computed styles, and panel/card pixels rather than a clipped screenshot of the preview underneath the top layer. All eight existing theme profiles and both browser projects are exercised. The geometry/style differences remain hard failures; pixel differences are diagnostic.

Progress and Spinner now have independent Vanilla playgrounds using `mountProgress` and `mountSpinner`. Vue uses the same progress normalization and SSR-safe spinner timing controller. Native source and browser tests include all three progress layouts, indeterminate/buffered states and all seven spinner variants. The parity matrix includes eleven additional indicator states across both browser projects and eight theme profiles.

ImageColorReveal and ExpandingGallery are now supplied by @palmui/media and @palmui/vue-media. Both native playgrounds use shared fixtures, image-source and keyboard contracts, preserve state across inspector updates, and are included in the visual parity matrix. VideoEmbed, VideoCard and VideoPlaylist also use the public Media package and Vue adapters; retired gallery player and CSS copies have been removed.

Cards, Date Picker, Booking, Color Picker and Carousel use their independent packages and corresponding Vue adapters. Native demos use the public binding APIs. The obsolete gallery date implementation, copied package styles and duplicate engine archives have been removed; local contract files only re-export the public types. `npm run check:extraction` guards this boundary before production builds.

## Installed package audit

After `npm run bootstrap`, run `npm run check:packages` to validate the installed Palm UI archives. The audit rejects Vue runtime dependencies in framework-independent manifests, missing Palm UI owners, dependency cycles, missing export targets (including type declarations and wildcard exports), and duplicate installed Palm UI copies. Synthetic fixtures test negative cases. The production build runs this check before TypeScript and Vite. Dev dependencies and external-package internals are intentionally outside this graph check.

## Component coverage

The catalog includes MentionInput, AudioPlayer and Notifications with independent engine bindings and both renderers. Public Vue component exports are checked against the actual installed package entry points in `e2e/public-component-coverage.spec.ts`. Compositional exports (Field, CalendarDatePicker, NavMenuPanel, ModalProvider, the Breadcrumb parts and Select parts) are searchable under the corresponding parent playground; they do not require duplicated standalone pages. The native registry and catalog are cross-checked, and the engine tests verify both renderers, public source imports and documentation. These checks complement the existing catalog visual/interaction tests.

The installed package audit distinguishes required dependency cycles from optional integration edges. An absent optional peer is allowed, but any installed internal peer must resolve to the pinned gallery owner. The audit validates legacy entry fields and repeated wildcard substitutions. Published Markdown is compared against the actual source contents. Plyr is owned by @palmui/media, not by the gallery.

### Button hover and motion audit

The shared CSS package exercises every public Button and IconButton effect in Chromium, including interrupted disabled/aria-disabled transitions, original edge hit areas, reduced-motion across eight themes, touch and forced colors. The gallery compares actual Vue and Vanilla buttons through resting, hover-entry, midpoint, settled, exit and keyboard-focus states. Captured frames use real pointer input and deterministic animation sampling. CSS and geometry parity are asserted; RGBA differences are recorded diagnostically. The same exported effect lists drive the audit, so newly added presets cannot silently escape it.

The expanded shared-style variant matrix covers all 406 supported combinations of appearance and effect in each token theme (3,248 combinations total), checking semantic foreground and resting surface, border preservation, effect color, contrast, geometry and real pointer hover. Button documentation distinguishes recommended pairings from API restrictions.
