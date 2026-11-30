import jsonld from '@digitalcredentials/jsonld';
import { JsonLdObj } from 'jsonld/jsonld-spec';
import { Buffer } from 'buffer';
import {
  RenderMethodPayload,
  IRendererProvider,
  IAgentPlugin,
  IRenderCredentialArgs,
  IRendererContext,
  IRenderResult,
  UnsignedCredential,
  IRenderer,
  VerifiableCredential,
  EnvelopedVerifiableCredential,
} from '@uncefact/vckit-core-types';
import { RenderDefaultContexts } from './render-default-contexts.js';
import schema from '@uncefact/vckit-core-types/build/plugin.schema.json' with { type: 'json' };
import * as jose from 'jose';

export const RENDER_METHOD = 'https://www.w3.org/2018/credentials#renderMethod';
export const TEMPLATE_IRI = 'https://w3id.org/vc/render-method#template'; // See issue https://github.com/uncefact/spec-untp/issues/334
export const URL_IRI = 'https://w3id.org/vc/render-method#url'; // See issue https://github.com/uncefact/spec-untp/issues/334

/**
 * A JSON-LD document returned by a {@link DocumentLoader}.
 * @public
 */
export interface RemoteDocument {
  /** The URL of a context linked through an HTTP `Link` header, if any. */
  contextUrl?: string | null;
  /** The final URL of the loaded document, after any redirects. */
  documentUrl: string;
  /**
   * The context document as loaded. For an address the renderer does not
   * bundle, the built-in loader returns it parsed under Node and as JSON
   * text in a browser. A loader of your own should return the whole context
   * file, including its top-level `@context`.
   */
  document: any;
}

/**
 * Loads the JSON-LD document at a URL. A renderer given a loader loads
 * contexts through it and does not fetch any itself, and a rejection fails
 * the render.
 *
 * The JSON-LD library may reuse a context it has already processed. Within
 * one process or page, an address a loader marked with `tag: 'static'`, or
 * one reached through `@import` in a context already processed, may not be
 * asked for again, including by another Renderer with a different loader.
 * @public
 */
export type DocumentLoader = (url: string) => Promise<RemoteDocument>;

/**
 * Renderer class responsible for rendering verifiable credentials using specified render methods.
 * @public
 */
export class Renderer implements IAgentPlugin {
  readonly methods: IRenderer;
  readonly schema = {
    components: {
      schemas: {
        ...schema.IRenderer.components.schemas,
      },
      methods: {
        ...schema.IRenderer.components.methods,
      },
    },
  };

  private providers: Record<string, IRendererProvider>;
  private defaultProvider: string | undefined;
  private documentLoader: DocumentLoader;

  /**
   * @param options - The providers, the default provider and an optional
   * `documentLoader`. A `documentLoader` replaces the built-in loader: the
   * renderer loads contexts through it and does not fetch any itself, within
   * the reuse limit described on {@link DocumentLoader}. To keep the built-in
   * behaviour as a fallback, wrap {@link defaultDocumentLoader}.
   */
  constructor(options: {
    providers?: Record<string, IRendererProvider>;
    defaultProvider?: string;
    documentLoader?: DocumentLoader;
  }) {
    this.providers = options.providers || {};
    this.defaultProvider = options.defaultProvider;
    this.documentLoader = options.documentLoader ?? defaultDocumentLoader;

    // Bind the renderCredential method to the instance of Renderer.
    this.methods = {
      renderCredential: this.renderCredential.bind(this),
    };
  }

  private getProvider(name: string): IRendererProvider {
    let provider: IRendererProvider | undefined =
      this.providers[name] ||
      (this.defaultProvider && this.providers[this.defaultProvider]);
    if (!provider) {
      throw new Error(`Renderer provider ${name} not found`);
    }
    return provider;
  }

  /**
   * Renders a verifiable credential using the specified render methods.
   * @param args - The arguments for rendering the credential.
   * @param context - The rendering context.
   * @returns The result of the rendering operation.
   * @throws If the render method is not found in the verifiable credential.
   */
  async renderCredential(
    args: IRenderCredentialArgs,
    context?: IRendererContext,
  ): Promise<IRenderResult> {
    try {
      let credential: VerifiableCredential | UnsignedCredential;
      const { credential: credentialArg } = args;
      if (
        (<EnvelopedVerifiableCredential>credentialArg).type ===
        'EnvelopedVerifiableCredential'
      ) {
        const jwt = (<EnvelopedVerifiableCredential>credentialArg).id.split(
          ',',
        )[1];
        credential = decodeJWTJose(jwt);
      } else {
        credential = {
          ...(<VerifiableCredential | UnsignedCredential>credentialArg),
        };
      }

      const [expandedDocument] = await expandVerifiableCredential(
        credential,
        this.documentLoader,
      );

      if (!expandedDocument) {
        throw new Error('Error expanding the verifiable credential');
      }

      const renderMethods: RenderMethodPayload[] | [] =
        extractRenderMethods(expandedDocument);

      if (!Array.isArray(renderMethods) || renderMethods.length === 0) {
        throw new Error('Render method not found in the verifiable credential');
      }

      const documents = await Promise.all(
        renderMethods.map(async (renderMethod) => {
          const rendererProvider = this.getProvider(renderMethod.type);
          const document = await rendererProvider.renderCredential({
            data: renderMethod.data,
            context,
            document: credential,
          });
          const responseDocument = {
            type: renderMethod.type,
            renderedTemplate: document.renderedTemplate
              ? convertToBase64(document.renderedTemplate)
              : '',
            name: document.name,
            id: document.id,
          };
          return responseDocument;
        }),
      );
      return { documents };
    } catch (error) {
      // console.error('Error rendering credential:', error);
      throw error;
    }
  }
}

/**
 * Expands a verifiable credential.
 * @param credential - The verifiable credential or unsigned credential.
 * @param documentLoader - Loads every remote context the credential lists.
 * @returns The expanded document.
 */
function expandVerifiableCredential(
  credential: VerifiableCredential | UnsignedCredential,
  documentLoader: DocumentLoader,
) {
  // base: null is used to prevent jsonld from resolving relative URLs.
  return jsonld.expand(credential, {
    base: null,
    documentLoader,
  });
}

/**
 * Extracts the render methods from an expanded document.
 * @param expandedDocument - The expanded JSON-LD document.
 * @returns The array of render methods.
 */

function extractRenderMethods(
  expandedDocument: JsonLdObj,
): RenderMethodPayload[] | [] {
  const result: RenderMethodPayload[] = [];
  const renders = (
    (expandedDocument[RENDER_METHOD] as JsonLdObj[]) || []
  ).filter((render) => {
    return render['@type'];
  });

  renders.forEach((renderMethod: Record<string, any>) => {
    let type = Array.isArray(renderMethod['@type'])
      ? renderMethod['@type'][0]
      : renderMethod['@type'];

    type = type?.split('#')[1] // Handle the case where the type is a URL.
      ? type.split('#')[1]
      : type;

    const data = { ...renderMethod };
    delete data['@type'];

    result.push({ type, data });
  });

  return result;
}

/**
 * converts a string to base64
 * @param content - The string to convert to base64.
 * @returns The base64 string.
 */
function convertToBase64(content: string): string {
  return Buffer.from(content).toString('base64');
}

/**
 * The renderer's built-in document loader. It serves the contexts in
 * {@link RenderDefaultContexts} from the bundle and fetches any other URL
 * with the jsonld XMLHttpRequest loader in a browser or its Node loader
 * otherwise, both of which follow a context linked by an HTTP `Link` header.
 * @param url - The URL of the document.
 * @returns The document.
 * @public
 */
export async function defaultDocumentLoader(
  url: string,
): Promise<RemoteDocument> {
  const documentLoaderFn = jsonld.documentLoaders?.xhr
    ? jsonld.documentLoaders.xhr()
    : jsonld.documentLoaders.node();
  const contextValue = RenderDefaultContexts.get(url);
  if (contextValue) {
    return {
      contextUrl: null,
      document: contextValue,
      documentUrl: url,
    };
  }
  return documentLoaderFn(url);
}

function decodeJWTJose(jwt: string): UnsignedCredential {
  return jose.decodeJwt(jwt);
}
