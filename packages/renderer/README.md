# Renderer Plugin

The Renderer Plugin is a module that provides rendering capabilities for verifiable credentials. It allows you to render verifiable credentials using different render methods, such as HTML templates.

## Implement a Render Provider

To implement a new render provider, follow these steps:

1. Implement the `IRendererProvider` interface, which includes the `renderCredential` method. This method takes two parameters: `template` (a string containing the template to be rendered) and `document` (a JSON object containing the data to be rendered). The method should return a string with the rendered document.

2. Save the provider file in the `packages/renderer/src/providers` folder, using a name that corresponds to the render type. For example, if you want to implement a provider for `WebRenderingTemplate2022`, name the provider file as `web-rendering-template-2022.ts`.

3. Delete `tsconfig.tsbuildinfo` and run build the plugin by running this command

```bash
pnpm build
```

To test it locally, you need to restart your vckit server.

4. Add the provider to the agent.yml file, as shown in the following example:

```yaml
renderer:
  $require: '@uncefact/vckit-renderer#Renderer'
  $args:
    - defaultProvider: WebRenderingTemplate2022
      providers:
        WebRenderingTemplate2022:
          $require: '@uncefact/vckit-renderer#WebRenderingTemplate2022'
```

## IRI Usage for Render Methods

When defining or consuming render methods, it's crucial to use correct and valid Internationalized Resource Identifiers (IRIs).

- The primary IRI for identifying render methods within a Verifiable Credential, as defined by the W3C VC Data Model, is `https://www.w3.org/2018/credentials#renderMethod`. This is used in the VC JSON-LD context to denote the `renderMethod` property. (See `RENDER_METHOD` constant in `packages/renderer/src/renderer.ts`).

- For properties within a specific render method implementation, such as `RenderTemplate2024`, IRIs should be constructed carefully. The `vckit` codebase follows the same approach observed in [digitalbazaar/vc-render-method-context](https://github.com/digitalbazaar/vc-render-method-context/blob/97c4aac6b39175398992e932c5c20cfd9b6309ef/contexts/v2rc1.jsonld#L35), where we use `https://w3id.org/vc/render-method#` as the base and add a suffix for common properties to avoid issues stemming from incorrect IRI construction (like appending to a base IRI fragment, which could lead to multiple `#` characters):

  - For the template string: `https://w3id.org/vc/render-method#template` (see `TEMPLATE_IRI` in `packages/renderer/src/providers/render-template-2024.ts` and `packages/renderer/src/providers/web-rendering-template-2022.ts`)
  - For a URL pointing to a template: `https://w3id.org/vc/render-method#url` (see `URL_IRI` in `packages/renderer/src/providers/render-template-2024.ts`)

- Other properties like `mediaType` (e.g., using `https://schema.org/encodingFormat`), `digestMultibase` (e.g., `https://w3id.org/security#digestMultibase`), and `name` (e.g., `https://schema.org/name`) should use their respective standard IRIs as per their defining specifications.

This approach ensures IRI validity and interoperability. For historical context and further details on the evolution of these IRIs within `vckit` and related discussions, refer to [GitHub issue uncefact/spec-untp#334](https://github.com/uncefact/spec-untp/issues/334).

## Usage

### Standalone

```typescript
import { WebRenderingTemplate2022 } from '@uncefact/vckit-renderer';

const params = {
  credential: {
    // Verifiable credential data...
  },
};

const WebRenderingTemplate2022 = new WebRenderingTemplate2022();
const renderer = new Renderer({
  providers: {
    WebRenderingTemplate2022,
  },
  defaultProvider: 'WebRenderingTemplate2022',
});
const context = {};
const result = await renderer.renderCredential(params, context);
// The result will be the encoded base64 of the rendered HTML string.
```

#### Supplying a document loader

The renderer expands each credential as JSON-LD, which loads every remote `@context` the credential lists. By default it serves the W3C credential contexts, the ODRL context and the VCkit render method contexts from its own bundle, and fetches any other context over the network.

Pass `documentLoader` to load contexts yourself, for example from copies your application bundles. The renderer then loads contexts through your loader and does not fetch any itself. The JSON-LD library may reuse a context it has already processed. Within one process or page, an address your loader marked with `tag: 'static'`, or one reached through `@import` in a context already processed, may not be asked for again, including by another `Renderer` with a different loader.

The renderer puts no time limit on your loader, so a loader that never settles leaves the render pending. If your loader rejects, `renderCredential` rejects with the JSON-LD processor's error. When the failing context is one the credential lists, your loader's own error is on its `details.cause`.

To keep the built-in behaviour for contexts you do not hold, call `defaultDocumentLoader` from your loader:

```typescript
import { type DocumentLoader, Renderer, WebRenderingTemplate2022, defaultDocumentLoader } from '@uncefact/vckit-renderer';
import untpContext from './untp-context.json' with { type: 'json' };

const bundledContexts = new Map<string, object>([['https://vocabulary.uncefact.org/untp/0.8.0/context/', untpContext]]);

const documentLoader: DocumentLoader = async (url) => {
  const document = bundledContexts.get(url);
  if (document) {
    return { contextUrl: null, documentUrl: url, document };
  }
  return defaultDocumentLoader(url);
};

const renderer = new Renderer({
  providers: {
    WebRenderingTemplate2022: new WebRenderingTemplate2022(),
  },
  defaultProvider: 'WebRenderingTemplate2022',
  documentLoader,
});
```

### With vckit

Using the vckit CLI or API

1. Override the default configuration file to agent.yml.

2. Using CLI:

```bash
pnpm vckit execute -m renderCredential -f test.json
# Provide the input JSON file, test.json, with the credential data.
```

3. Using API:

```bash
pnpm vckit server
```

```bash
curl -X 'POST' \
  'http://localhost:3332/agent/renderCredential' \
  -H 'accept: application/json; charset=utf-8' \
  -H 'Authorization: Bearer test123' \
  -H 'Content-Type: application/json' \
  -d '{
  "credential": {
    // Verifiable credential data...
  }
}'
```
