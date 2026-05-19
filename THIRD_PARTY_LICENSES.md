# Third-party Licenses

`nuxt-pdf` v0.1 is designed to remain free and open source. The core package avoids paid SDKs, paid SaaS APIs, commercial PDF engines and proprietary dependencies.

The dependency policy is:

- allowed: MIT, Apache-2.0, BSD-style, ISC and similarly permissive open source licenses;
- review required: LGPL/MPL or copyleft dependencies;
- blocked in core: proprietary, paid-only, usage-metered or source-unavailable dependencies.

## Runtime Dependencies

| Dependency | Purpose | License | Cost |
| --- | --- | --- | --- |
| `pdfjs-dist` | Render and parse PDF files in the browser | Apache-2.0 | Free |
| `pdf-lib` | Create, merge and modify PDF files in JavaScript | MIT | Free |
| `nuxt` | Host framework, provided by the app as peer dependency | MIT | Free |
| `vue` | UI framework, provided by Nuxt/app as peer dependency | MIT | Free |

## Development Dependencies

| Dependency | Purpose | License | Cost |
| --- | --- | --- | --- |
| `@nuxt/kit` | Nuxt module authoring | MIT | Free |
| `@nuxt/schema` | Nuxt types | MIT | Free |
| `@nuxt/test-utils` | Nuxt testing utilities | MIT | Free |
| `@types/node` | Node.js type definitions | MIT | Free |
| `@vue/tsconfig` | Vue TypeScript base config | MIT | Free |
| `unbuild` | Library build tool | MIT | Free |
| `vitest` | Unit testing | MIT | Free |
| `typescript` | Type checking | Apache-2.0 | Free |
| `vue-tsc` | Vue type checking | MIT | Free |

## Explicitly Not Included In v0.1 Core

- Tiptap Pro or paid rich-text services.
- Browserless or any hosted PDF rendering API.
- Commercial PDF SDKs.
- Paid OCR, signing or PDF/A services.

Future integrations can be added as optional adapters only if the core package remains usable without them.
