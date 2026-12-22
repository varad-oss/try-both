# Licences

What the app uses, and under which licence. Generated on 22 December 2026 from the installed packages (`npm ls --omit=dev --all`, then each package's own `package.json`).

## Packages the app ships

Seven packages are named in `package.json`: `@forge/api`, `@forge/bridge`, `@forge/kvs`, `@forge/react`, `@forge/resolver`, `react` and `react-dom`. With what they bring along, 221 packages:

| Licence | Packages |
|---|---|
| MIT | 103 |
| Apache-2.0 | 93 |
| Atlassian Developer Terms | 10 |
| BSD-2-Clause | 5 |
| BlueOak-1.0.0 | 4 |
| ISC | 4 |
| 0BSD | 1 |
| BSD-3-Clause | 1 |

The `@forge/*` packages are Atlassian's, used under the Atlassian Developer Terms. React and React DOM are MIT. No package carries a copyleft licence (GPL, LGPL, AGPL, MPL).

## Tools used to build and test, not shipped

| Package | Version asked for |
|---|---|
| `@axe-core/playwright` | ^4.14.1 |
| `@playwright/test` | ^1.66.1 |
| `@types/node` | ^26.6.12 |
| `@types/react` | ^18.3.33 |
| `@types/react-dom` | ^18.3.7 |
| `tsx` | ^4.23.16 |
| `typescript` | ^7.1.2 |
| `vite` | ^8.4.5 |
| `vitest` | ^5.1.2 |

## Tools used for the draft video, not shipped

The captioned draft in `video/demo/` is HTML rendered to MP4. Neither tool is part of the app or its `package.json`.

| Tool | Version | Licence |
|---|---|---|
| `hyperframes` (HeyGen), run with `npx` | 0.8.157 | Apache-2.0 |
| GSAP (GreenSock), loaded by the video page | 3.14.2 | GSAP standard no-charge licence, https://gsap.com/standard-license |
| Inter typeface, embedded by `hyperframes` when it renders | bundled | SIL Open Font License 1.1 |

## AI tools

- Claude (Anthropic), in Claude Code: planning, code, tests, reviews and the written texts.
- Rovo (Atlassian): the agent inside the app runs on Rovo.

## Every shipped package

| Package | Licence |
|---|---|
| `@atlaskit/adf-schema-generator@4.0.5` | Apache-2.0 |
| `@atlaskit/adf-schema@56.7.3` | Apache-2.0 |
| `@atlaskit/adf-schema@57.9.1` | Apache-2.0 |
| `@atlaskit/adf-utils@20.9.90` | Apache-2.0 |
| `@atlaskit/analytics-next-stable-react-context@1.0.1` | Apache-2.0 |
| `@atlaskit/analytics-next@12.6.2` | Apache-2.0 |
| `@atlaskit/app-provider@8.3.1` | Apache-2.0 |
| `@atlaskit/atlassian-context@1.2.0` | Apache-2.0 |
| `@atlaskit/atlassian-context@2.2.0` | Apache-2.0 |
| `@atlaskit/avatar@31.0.10` | Apache-2.0 |
| `@atlaskit/badge@22.0.1` | Apache-2.0 |
| `@atlaskit/banner@15.3.5` | Apache-2.0 |
| `@atlaskit/blanket@16.4.6` | Apache-2.0 |
| `@atlaskit/breadcrumbs@17.8.10` | Apache-2.0 |
| `@atlaskit/browser-apis@1.2.0` | Apache-2.0 |
| `@atlaskit/button@25.8.6` | Apache-2.0 |
| `@atlaskit/calendar@19.6.4` | Apache-2.0 |
| `@atlaskit/comment@14.2.8` | Apache-2.0 |
| `@atlaskit/css@1.1.13` | Apache-2.0 |
| `@atlaskit/datetime-picker@19.5.9` | Apache-2.0 |
| `@atlaskit/dropdown-menu@22.2.15` | Apache-2.0 |
| `@atlaskit/ds-lib@2.7.0` | Apache-2.0 |
| `@atlaskit/ds-lib@9.0.1` | Apache-2.0 |
| `@atlaskit/dynamic-table@19.3.11` | Apache-2.0 |
| `@atlaskit/editor-prosemirror@8.0.3` | Apache-2.0 |
| `@atlaskit/editor-prosemirror@9.1.1` | Apache-2.0 |
| `@atlaskit/feature-gate-js-client@6.0.2` | Apache-2.0 |
| `@atlaskit/feature-gate-js-client@8.2.0` | Apache-2.0 |
| `@atlaskit/flag-client@1.2.2` | Apache-2.0 |
| `@atlaskit/forge-react-types@2.21.1` | Apache-2.0 |
| `@atlaskit/form@18.3.9` | Apache-2.0 |
| `@atlaskit/heading@8.0.1` | Apache-2.0 |
| `@atlaskit/icon-lab@7.16.0` | Apache-2.0 |
| `@atlaskit/icon@38.5.1` | Apache-2.0 |
| `@atlaskit/inline-dialog@20.3.13` | Apache-2.0 |
| `@atlaskit/inline-edit@16.7.4` | Apache-2.0 |
| `@atlaskit/interaction-context@4.3.1` | Apache-2.0 |
| `@atlaskit/layering@6.1.1` | Apache-2.0 |
| `@atlaskit/link@5.1.8` | Apache-2.0 |
| `@atlaskit/locale@5.5.1` | Apache-2.0 |
| `@atlaskit/logo@23.4.1` | Apache-2.0 |
| `@atlaskit/lozenge@17.0.15` | Apache-2.0 |
| `@atlaskit/menu@11.2.1` | Apache-2.0 |
| `@atlaskit/modal-dialog@17.5.2` | Apache-2.0 |
| `@atlaskit/motion@10.0.6` | Apache-2.0 |
| `@atlaskit/navigation-system@12.3.4` | Apache-2.0 |
| `@atlaskit/object@2.3.6` | Apache-2.0 |
| `@atlaskit/pagination@17.3.6` | Apache-2.0 |
| `@atlaskit/platform-feature-experiments@0.4.0` | Apache-2.0 |
| `@atlaskit/platform-feature-flags-react@1.2.0` | Apache-2.0 |
| `@atlaskit/platform-feature-flags@0.3.0` | Apache-2.0 |
| `@atlaskit/platform-feature-flags@2.2.2` | Apache-2.0 |
| `@atlaskit/popper@9.4.15` | Apache-2.0 |
| `@atlaskit/popup@11.1.5` | Apache-2.0 |
| `@atlaskit/portal@7.1.0` | Apache-2.0 |
| `@atlaskit/pragmatic-drag-and-drop-hitbox@3.0.1` | Apache-2.0 |
| `@atlaskit/pragmatic-drag-and-drop-react-beautiful-dnd-autoscroll@3.2.1` | Apache-2.0 |
| `@atlaskit/pragmatic-drag-and-drop-react-beautiful-dnd-migration@3.5.3` | Apache-2.0 |
| `@atlaskit/pragmatic-drag-and-drop-react-drop-indicator@4.3.0` | Apache-2.0 |
| `@atlaskit/pragmatic-drag-and-drop@4.0.2` | Apache-2.0 |
| `@atlaskit/primitives@23.2.0` | Apache-2.0 |
| `@atlaskit/progress-bar@5.3.7` | Apache-2.0 |
| `@atlaskit/progress-tracker@11.4.5` | Apache-2.0 |
| `@atlaskit/radio@10.2.8` | Apache-2.0 |
| `@atlaskit/react-compiler-gating@0.2.7` | Apache-2.0 |
| `@atlaskit/react-select@4.13.9` | Apache-2.0 |
| `@atlaskit/react-ufo@7.13.0` | Apache-2.0 |
| `@atlaskit/react-ufo@8.12.1` | Apache-2.0 |
| `@atlaskit/section-message@10.3.1` | Apache-2.0 |
| `@atlaskit/select@23.4.0` | Apache-2.0 |
| `@atlaskit/side-nav-items@2.9.1` | Apache-2.0 |
| `@atlaskit/skeleton@4.4.5` | Apache-2.0 |
| `@atlaskit/spinner@20.4.5` | Apache-2.0 |
| `@atlaskit/tabs@21.3.2` | Apache-2.0 |
| `@atlaskit/tag-group@13.4.3` | Apache-2.0 |
| `@atlaskit/tag@17.3.0` | Apache-2.0 |
| `@atlaskit/textarea@11.0.2` | Apache-2.0 |
| `@atlaskit/textfield@11.0.1` | Apache-2.0 |
| `@atlaskit/theme@28.2.7` | Apache-2.0 |
| `@atlaskit/tile@5.0.0` | Apache-2.0 |
| `@atlaskit/tmp-editor-statsig@147.1.0` | Apache-2.0 |
| `@atlaskit/tmp-editor-statsig@307.0.0` | Apache-2.0 |
| `@atlaskit/toggle@17.3.8` | Apache-2.0 |
| `@atlaskit/tokens@1.61.0` | Apache-2.0 |
| `@atlaskit/tokens@20.17.0` | Apache-2.0 |
| `@atlaskit/tooltip@24.4.11` | Apache-2.0 |
| `@atlaskit/top-layer@9.1.1` | Apache-2.0 |
| `@atlaskit/visually-hidden@4.4.0` | Apache-2.0 |
| `@babel/code-frame@7.29.20` | MIT |
| `@babel/generator@7.29.21` | MIT |
| `@babel/helper-globals@7.29.17` | MIT |
| `@babel/helper-validator-identifier@7.29.20` | MIT |
| `@babel/parser@7.29.21` | MIT |
| `@babel/runtime@7.29.20` | MIT |
| `@babel/template@7.29.17` | MIT |
| `@babel/traverse@7.29.20` | MIT |
| `@babel/types@7.29.20` | MIT |
| `@compiled/react@1.0.2` | Apache-2.0 |
| `@compiled/react@2.0.1` | Apache-2.0 |
| `@emotion/hash@0.9.2` | MIT |
| `@emotion/memoize@0.9.0` | MIT |
| `@emotion/react@11.14.0` | MIT |
| `@emotion/serialize@1.3.3` | MIT |
| `@emotion/unitless@0.10.0` | MIT |
| `@emotion/utils@1.4.2` | MIT |
| `@floating-ui/core@1.8.1` | MIT |
| `@floating-ui/dom@1.8.1` | MIT |
| `@floating-ui/utils@0.2.13` | MIT |
| `@forge/api@8.6.1` | Atlassian Developer Terms |
| `@forge/auth@1.0.0` | Atlassian Developer Terms |
| `@forge/bridge@7.5.1` | Atlassian Developer Terms |
| `@forge/egress@3.0.2` | Atlassian Developer Terms |
| `@forge/i18n@1.0.2` | Atlassian Developer Terms |
| `@forge/kvs@2.1.5` | Atlassian Developer Terms |
| `@forge/manifest@13.11.0` | Atlassian Developer Terms |
| `@forge/react@12.6.2` | Atlassian Developer Terms |
| `@forge/resolver@2.0.2` | Atlassian Developer Terms |
| `@forge/util@4.1.0` | Atlassian Developer Terms |
| `@isaacs/nonrecursive-glob-match@1.1.9` | BlueOak-1.0.0 |
| `@jridgewell/gen-mapping@0.3.13` | MIT |
| `@jridgewell/sourcemap-codec@1.6.0` | MIT |
| `@jridgewell/trace-mapping@0.3.31` | MIT |
| `@opentelemetry/api@1.10.0` | Apache-2.0 |
| `@popperjs/core@2.11.8` | MIT |
| `@sentry-internal/tracing@7.106.0` | MIT |
| `@sentry/core@7.106.0` | MIT |
| `@sentry/node@7.106.0` | MIT |
| `@sentry/types@7.106.0` | MIT |
| `@sentry/utils@7.106.0` | MIT |
| `@statsig/client-core@3.30.2` | ISC |
| `@statsig/js-client@3.30.2` | ISC |
| `@types/history@4.7.11` | MIT |
| `@types/iframe-resizer@3.5.13` | MIT |
| `@types/markdown-it@14.2.0` | MIT |
| `@types/react-reconciler@0.28.9` | MIT |
| `@types/react@18.3.33` | MIT |
| `ajv-formats@2.1.1` | MIT |
| `ajv@8.20.0` | MIT |
| `balanced-match@4.0.4` | MIT |
| `bind-event-listener@3.0.0` | MIT |
| `bowser-ultralight@1.0.6` | MIT |
| `brace-expansion@5.1.6` | MIT |
| `css-box-model@1.2.1` | MIT |
| `css-color-names@0.0.4` | MIT |
| `csstype@3.2.4` | MIT |
| `date-fns@2.30.0` | MIT |
| `debug@4.4.3` | MIT |
| `detect-node-es@1.1.0` | MIT |
| `dom-serializer@3.2.0` | MIT |
| `domelementtype@3.0.0` | BSD-2-Clause |
| `domhandler@6.0.1` | BSD-2-Clause |
| `domutils@4.1.2` | BSD-2-Clause |
| `entities@8.1.0` | BSD-2-Clause |
| `entities@9.0.0` | BSD-2-Clause |
| `eventemitter3@4.0.7` | MIT |
| `exenv@1.2.2` | BSD-3-Clause |
| `final-form-focus@1.1.2` | MIT |
| `final-form@4.20.10` | MIT |
| `focus-lock@1.3.6` | MIT |
| `glob@15.0.9` | BlueOak-1.0.0 |
| `hash-wasm@4.13.0` | MIT |
| `headers-utils@3.0.2` | MIT |
| `htmlparser2@12.0.0` | MIT |
| `iframe-resizer@4.4.5` | MIT |
| `js-tokens@4.0.0` | MIT |
| `jsesc@3.1.0` | MIT |
| `linkify-it@5.0.4` | MIT |
| `lodash@4.18.1` | MIT |
| `loose-envify@1.4.0` | MIT |
| `markdown-it@14.3.4` | MIT |
| `memoize-one@6.0.0` | MIT |
| `mime-db@1.52.0` | MIT |
| `mime-types@2.1.35` | MIT |
| `minimatch@11.0.20` | BlueOak-1.0.0 |
| `ms@2.1.3` | MIT |
| `object-assign@4.1.1` | MIT |
| `path-scurry@4.1.4` | BlueOak-1.0.0 |
| `picocolors@1.1.1` | ISC |
| `prop-types@15.8.1` | MIT |
| `prosemirror-commands@1.7.1` | MIT |
| `prosemirror-dropcursor@1.8.2` | MIT |
| `prosemirror-history@1.5.0` | MIT |
| `prosemirror-keymap@1.2.3` | MIT |
| `prosemirror-markdown@1.13.2` | MIT |
| `prosemirror-markdown@1.13.4` | MIT |
| `prosemirror-model@1.25.4` | MIT |
| `prosemirror-model@1.25.9` | MIT |
| `prosemirror-state@1.4.4` | MIT |
| `prosemirror-transform@1.10.5` | MIT |
| `prosemirror-transform@1.12.0` | MIT |
| `prosemirror-utils@1.2.2` | Apache-2.0 |
| `prosemirror-view@1.41.5` | MIT |
| `prosemirror-view@1.41.9` | MIT |
| `raf-schd@4.0.3` | MIT |
| `react-clientside-effect@1.2.8` | MIT |
| `react-dom@18.3.1` | MIT |
| `react-fast-compare@3.2.4` | MIT |
| `react-focus-lock@2.13.7` | MIT |
| `react-hook-form@7.65.0` | MIT |
| `react-is@16.13.1` | MIT |
| `react-is@18.3.1` | MIT |
| `react-magnetic-di@3.2.6` | MIT |
| `react-popper@2.3.0` | MIT |
| `react-reconciler@0.29.2` | MIT |
| `react-scrolllock@5.0.1` | MIT |
| `react-shallow-renderer@16.15.0` | MIT |
| `react-test-renderer@18.3.1` | MIT |
| `react-uid@2.4.0` | MIT |
| `react@18.3.1` | MIT |
| `scheduler@0.23.2` | MIT |
| `tiny-invariant@1.3.3` | MIT |
| `tslib@2.9.1` | 0BSD |
| `typescript@7.1.2` | Apache-2.0 |
| `uc.micro@2.1.0` | MIT |
| `use-callback-ref@1.3.3` | MIT |
| `use-isomorphic-layout-effect@1.2.1` | MIT |
| `use-memo-one@1.1.3` | MIT |
| `use-sidecar@1.1.3` | MIT |
| `uuid@11.1.1` | MIT |
| `warning@4.0.3` | MIT |
| `yaml@2.9.1` | ISC |
