# Palm UI public gallery

Preserve original navigation, component catalog, design and hash URLs. Use the independent public package implementations when available; the gallery owns only demos, documentation and transitional unmigrated components. Do not alter the private source workspace. Use strict TypeScript and Vue 3.5+, verify production builds, accessibility and desktop/mobile browser tests. Do not add unlicensed media or copy private skills/credentials. Publish the organization root via GitHub Actions only after successful tests.

Name components by their UI role and effects/variants by observable visual behavior. Do not expose brand, product, author, or reference names as generic API values. Actual integrations retain their provider names. Catalog titles must match public component names; Vue, Vanilla, CSS, inspector options, examples, documentation and tests must use the same canonical spelling. Preserve existing route IDs unless an explicit migration is needed. Keep reference attribution in provenance notices rather than API names.

Legacy demo URLs may be normalized in `resolvePlaygroundRoute`; never add legacy effect or variant values back to the component API just to support bookmarks.
