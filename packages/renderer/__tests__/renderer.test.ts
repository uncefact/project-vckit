import { jest } from '@jest/globals';
import jsonld from '@digitalcredentials/jsonld';
import { Renderer } from '../src/renderer';
import { defaultDocumentLoader, DocumentLoader } from '../src/index';
import { WebRenderingTemplate2022 } from '../src/providers/web-rendering-template-2022';
import { RenderTemplate2024 } from '../src/providers/render-template-2024';
import {
  IRendererProvider,
  IRenderCredentialArgs,
  IRendererContext,
  IRenderResult,
  RenderDocument,
  IRenderedResult,
  UnsignedCredential,
} from '@uncefact/vckit-core-types';
import universityDegreeCredential from '../fixtures/university-degree-credential.json';
import universityDegreeCredentialTemplate2024 from '../fixtures/univerisity-degree-credential-template-2024.json';
import credentialsV2Context from '../src/contexts/www.w3.org_ns_credentials_v2.json';

describe('Renderer', () => {
  // Mock renderer provider
  const MockWebRenderingTemplate2022: IRendererProvider = {
    async renderCredential({
      data: any,
      document: RenderDocument,
    }): Promise<IRenderedResult> {
      // Mock implementation
      return {
        renderedTemplate: 'Rendered credential successfully',
      };
    },

    extractData(data: any): { [k: string]: any } {
      return { template: 'Rendered credential successfully' };
    },
  };

  const MockRenderTemplate2024: IRendererProvider = {
    async renderCredential({
      data: any,
      document: RenderDocument,
    }): Promise<IRenderedResult> {
      // Mock implementation
      return {
        renderedTemplate: 'Rendered credential successfully',
      };
    },

    extractData(data: any): { [k: string]: any } {
      return { template: 'Rendered credential successfully' };
    },
  };

  // Create an instance of Renderer
  const renderer = new Renderer({
    providers: {
      WebRenderingTemplate2022: new WebRenderingTemplate2022(),
      RenderTemplate2024: new RenderTemplate2024(),
    },
    defaultProvider: 'WebRenderingTemplate2022',
  });

  // Create an instance of Renderer with mock provider
  const rendererMockProvider = new Renderer({
    providers: {
      WebRenderingTemplate2022: MockWebRenderingTemplate2022,
      RenderTemplate2024: MockRenderTemplate2024,
    },
    defaultProvider: 'WebRenderingTemplate2022',
  });

  const renderer2024Provider = new Renderer({
    providers: {
      RenderTemplate2024: MockRenderTemplate2024,
    },
    defaultProvider: 'RenderTemplate2024',
  });
  // Create an instance of Renderer with no default provider
  const rendererNoDefault = new Renderer({
    providers: {
      WebRenderingTemplate2022: MockWebRenderingTemplate2022,
    },
  });

  it('should render a verifiable credential using the specified render methods', async () => {
    const context: any = {
      agent: {
        computeHash: () => {
          return 'zQmXPqSNrf6ZR2R5VVdYRpPxQREDCW1i3h98NAHLdAwLBxx';
        },
      },
    };
    // Mock data using WebRenderingTemplate2022
    const webRenderingTemplate2022Args: IRenderCredentialArgs = {
      credential: universityDegreeCredential,
    };

    // Mock data using RenderTemplate2024
    const renderTemplate2024Args: IRenderCredentialArgs = {
      credential: universityDegreeCredentialTemplate2024,
    };

    // Call the renderCredential method
    const webRenderingTemplate2022Result: IRenderResult =
      await renderer.renderCredential(
        webRenderingTemplate2022Args,
        context as IRendererContext,
      );

    const renderTemplate2024Result: IRenderResult =
      await renderer.renderCredential(
        renderTemplate2024Args,
        context as IRendererContext,
      );

    // Verify the result
    expect(webRenderingTemplate2022Result.documents).toEqual([
      {
        renderedTemplate:
          'PGRpdiBzdHlsZT0id2lkdGg6MzAwcHg7IGhlaWdodDoxMDBweDsgYm9yZGVyOiAycHggc29saWQgYmxhY2s7IHRleHQtYWxpZ246Y2VudGVyIj4KICA8ZGl2PgogICAgVGhpcyBCYWNoZWxvciBvZiBTY2llbmNlIGFuZCBBcnRzIGlzIGNvbmZlcnJlZCB0bwogIDwvZGl2PgogIDxzdHJvbmcgc3R5bGU9ImZvbnQtc2l6ZTogMTZweCI+CiAgICBKYW5lIFNtaXRoCiAgPC9zdHJvbmc+CiAgPGRpdj4KICAgIGJ5IEV4YW1wbGUgVW5pdmVyc2l0eS4KICA8L2Rpdj4KPC9kaXY+',
        type: 'WebRenderingTemplate2022',
      },
    ]);

    expect(renderTemplate2024Result.documents).toEqual([
      {
        renderedTemplate: 'PGRpdiBzdHlsZT0id2lkdGg6MzAwcHg7IGhlaWdodDozMDBweDsgYm9yZGVyOiAycHggc29saWQgYmxhY2s7IHRleHQtYWxpZ246Y2VudGVyIj4gIAoJPGgyPkNlcnRpZmljYXRlPC9oMj4KICAgIDxwPk9mIENvbXBsZXRpb248L3A+CiAgPGRpdj4gICAgVGhpcyBpcyB0byBjZXJ0aWZ5IHRoYXQgIDwvZGl2PiAgCiAgPHN0cm9uZyBzdHlsZT0iZm9udC1zaXplOiAxNnB4Ij4gICBKb2huIERvZSAgPC9zdHJvbmc+CiAgPGRpdj5oYXMgY29tcGxldGVkIHRoZSBCYWNoZWxvciBvZiBDb21wdXRlciBTY2llbmNlPC9kaXY+CiAgPGRpdj4gICAgYnkgRXhhbXBsZSBVbml2ZXJzaXR5LiAgPC9kaXY+CjwvZGl2Pg==',
        type: 'RenderTemplate2024',
        id: undefined,
        name: undefined,
      },
    ]);
  });

  it('should render a verifiable credential using the default render method', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        ...universityDegreeCredential,
        renderMethod: [
          {
            template:
              '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="100">\n  <rect width="100%" height="100%" style="fill:rgb(0,0,255);stroke-width:2;stroke:rgb(0,0,0)" />\n  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" style="font-size:16px">Jane Smith</text>\n</svg>',
            'type': 'SvgRenderingHint2022',
          },
        ],
      },
    };
    const context = {};

    // Call the renderCredential method
    const result: IRenderResult = await rendererMockProvider.renderCredential(
      args,
      context as IRendererContext,
    );

    // Verify the result
    expect(result.documents).toEqual([
      {
        renderedTemplate: 'UmVuZGVyZWQgY3JlZGVudGlhbCBzdWNjZXNzZnVsbHk=',
        type: 'SvgRenderingHint2022',
      },
    ]);
  });

  it('should throw an error if the verifiable credential does not contain a render method', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        '@context': [
          'https://www.w3.org/2018/credentials/v1',
          'https://www.w3.org/2018/credentials/examples/v1',
          {
            renderMethod: 'https://www.w3.org/2018/credentials#renderMethod',
          },
        ],
        id: 'http://example.edu/credentials/3732',
        type: ['VerifiableCredential', 'UniversityDegreeCredential'],
        issuer: 'https://example.edu/issuers/565049',
        issuanceDate: '2010-01-01T00:00:00Z',
        credentialSubject: {
          id: 'did:example:ebfeb1f712ebc6f1c276e12ec21',
        },
      },
    };
    const context = {};

    // Call the renderCredential method
    await expect(
      rendererMockProvider.renderCredential(args, context as IRendererContext),
    ).rejects.toThrow('Render method not found in the verifiable credential');
  });

  it('should throw an error with invalid @type and non-default provider', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        '@context': [
          'https://www.w3.org/2018/credentials/v1',
          'https://www.w3.org/2018/credentials/examples/v1',
          {
            renderMethod: 'https://www.w3.org/2018/credentials#renderMethod',
          },
        ],
        id: 'http://example.edu/credentials/3732',
        type: ['VerifiableCredential', 'UniversityDegreeCredential'],
        issuer: 'https://example.edu/issuers/565049',
        issuanceDate: '2010-01-01T00:00:00Z',
        credentialSubject: {},
        renderMethod: [
          {
            template: 'random-template',
            '@type': 'invalid-render-type',
          },
        ],
      },
    };
    const context = {};

    // Call the renderCredential method
    await expect(
      rendererNoDefault.renderCredential(args, context as IRendererContext),
    ).rejects.toThrow('Renderer provider invalid-render-type not found');
  });

  it('should throw an error if the verifiable credential does not contain a render method', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        '@context': [
          'https://www.w3.org/2018/credentials/v1',
          'https://www.w3.org/2018/credentials/examples/v1',
        ],
        id: 'http://example.edu/credentials/3732',
        type: ['VerifiableCredential', 'UniversityDegreeCredential'],
        issuer: 'https://example.edu/issuers/565049',
        issuanceDate: '2010-01-01T00:00:00Z',
        credentialSubject: {},
        render: [
          {
            template: 'random-template',
            '@type': 'WebRenderingTemplate2022',
          },
        ],
      },
    };
    const context = {};
    // Call the renderCredential method
    await expect(
      renderer.renderCredential(args, context as IRendererContext),
    ).rejects.toThrow('Render method not found in the verifiable credential');
  });

  it('should throw an error if the verifiable credential is not valid', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {} as any,
    };
    const context = {};

    await expect(
      renderer.renderCredential(args, context as IRendererContext),
    ).rejects.toThrow('Error expanding the verifiable credential');
  });

  it('should render a verifiable credential with an empty context object', async () => {
    const context: any = {};
    // Mock data using WebRenderingTemplate2022
    const webRenderingTemplate2022Args: IRenderCredentialArgs = {
      credential: universityDegreeCredential,
    };

    // Mock data using RenderTemplate2024
    const renderTemplate2024Args: IRenderCredentialArgs = {
      credential: universityDegreeCredentialTemplate2024,
    };

    // Call the renderCredential method
    const webRenderingTemplate2022Result: IRenderResult =
      await renderer.renderCredential(
        webRenderingTemplate2022Args,
        context as IRendererContext,
      );

    const renderTemplate2024Result: IRenderResult =
      await renderer.renderCredential(
        renderTemplate2024Args,
        context as IRendererContext,
      );

    // Verify the result
    expect(webRenderingTemplate2022Result.documents).toEqual([
      {
        renderedTemplate:
          'PGRpdiBzdHlsZT0id2lkdGg6MzAwcHg7IGhlaWdodDoxMDBweDsgYm9yZGVyOiAycHggc29saWQgYmxhY2s7IHRleHQtYWxpZ246Y2VudGVyIj4KICA8ZGl2PgogICAgVGhpcyBCYWNoZWxvciBvZiBTY2llbmNlIGFuZCBBcnRzIGlzIGNvbmZlcnJlZCB0bwogIDwvZGl2PgogIDxzdHJvbmcgc3R5bGU9ImZvbnQtc2l6ZTogMTZweCI+CiAgICBKYW5lIFNtaXRoCiAgPC9zdHJvbmc+CiAgPGRpdj4KICAgIGJ5IEV4YW1wbGUgVW5pdmVyc2l0eS4KICA8L2Rpdj4KPC9kaXY+',
        type: 'WebRenderingTemplate2022',
      },
    ]);

    expect(renderTemplate2024Result.documents).toEqual([
      {
        renderedTemplate: 'PGRpdiBzdHlsZT0id2lkdGg6MzAwcHg7IGhlaWdodDozMDBweDsgYm9yZGVyOiAycHggc29saWQgYmxhY2s7IHRleHQtYWxpZ246Y2VudGVyIj4gIAoJPGgyPkNlcnRpZmljYXRlPC9oMj4KICAgIDxwPk9mIENvbXBsZXRpb248L3A+CiAgPGRpdj4gICAgVGhpcyBpcyB0byBjZXJ0aWZ5IHRoYXQgIDwvZGl2PiAgCiAgPHN0cm9uZyBzdHlsZT0iZm9udC1zaXplOiAxNnB4Ij4gICBKb2huIERvZSAgPC9zdHJvbmc+CiAgPGRpdj5oYXMgY29tcGxldGVkIHRoZSBCYWNoZWxvciBvZiBDb21wdXRlciBTY2llbmNlPC9kaXY+CiAgPGRpdj4gICAgYnkgRXhhbXBsZSBVbml2ZXJzaXR5LiAgPC9kaXY+CjwvZGl2Pg==',
        type: 'RenderTemplate2024',
        id: undefined,
        name: undefined,
      },
    ]);
  });

  it('should render a verifiable credential with multiple render methods', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        ...universityDegreeCredential,
        renderMethod: [
          {
            template: 'template1',
            '@type': 'WebRenderingTemplate2022',
          },
          {
            template: 'template2',
            '@type': 'WebRenderingTemplate2022',
          },
        ],
      },
    };
    const context = {};
    // Call the renderCredential method
    const result: IRenderResult = await renderer.renderCredential(
      args,
      context as IRendererContext,
    );
    // Verify the result
    expect(result.documents).toEqual([
      {
        renderedTemplate: 'dGVtcGxhdGUx',
        type: 'WebRenderingTemplate2022',
      },
      {
        renderedTemplate: 'dGVtcGxhdGUy',
        type: 'WebRenderingTemplate2022',
      },
    ]);
  });

  it('should render a verifiable credential with JWT - Enveloping Proof Jose', async () => {
    // Mock data
    const args: IRenderCredentialArgs = {
      credential: {
        "@context": ["https://www.w3.org/ns/credentials/v2"],
        "type": "EnvelopedVerifiableCredential",
        "id": "data:application/vc+jwt,eyJhbGciOiJFZERTQSIsImtpZCI6ImRpZDp3ZWI6dW5jZWZhY3QuZ2l0aHViLmlvOnByb2plY3QtdmNraXQ6dGVzdC1hbmQtZGV2ZWxvcG1lbnQjN2FmMTM2YThlZmExMWE0ZGYyZTkwMTBiOTcyYmRiOTJhMDAxMzcyNGI1MGU1ZWZhNDU0MDdhMmRkZWExODRlNi1Kc29uV2ViS2V5LWtleS0wIiwiY3R5IjoidmMiLCJ0eXAiOiJ2Yytqd3QifQ.eyJAY29udGV4dCI6WyJodHRwczovL3d3dy53My5vcmcvbnMvY3JlZGVudGlhbHMvdjIiLCJodHRwczovL3d3dy53My5vcmcvbnMvY3JlZGVudGlhbHMvZXhhbXBsZXMvdjIiLHsiQGNvbnRleHQiOnsicmVuZGVyTWV0aG9kUHJlZml4IjoiaHR0cHM6Ly93M2lkLm9yZy92Yy9yZW5kZXItbWV0aG9kIyIsInhzZCI6Imh0dHA6Ly93d3cudzMub3JnLzIwMDEvWE1MU2NoZW1hIyIsIkBwcm90ZWN0ZWQiOnRydWUsIkB2ZXJzaW9uIjoxLjEsIldlYlJlbmRlcmluZ1RlbXBsYXRlMjAyMiI6eyJAcHJvdGVjdGVkIjp0cnVlLCJAaWQiOiJyZW5kZXJNZXRob2RQcmVmaXg6V2ViUmVuZGVyaW5nVGVtcGxhdGUyMDIyIiwiQGNvbnRleHQiOnsiQHByb3RlY3RlZCI6dHJ1ZSwidGVtcGxhdGUiOnsiQGlkIjoicmVuZGVyTWV0aG9kUHJlZml4OnRlbXBsYXRlIiwiQHR5cGUiOiJ4c2Q6c3RyaW5nIn19fX19XSwiaWQiOiJodHRwOi8vdW5pdmVyc2l0eS5leGFtcGxlL2NyZWRlbnRpYWxzLzE4NzIiLCJ0eXBlIjpbIlZlcmlmaWFibGVDcmVkZW50aWFsIiwiRXhhbXBsZUFsdW1uaUNyZWRlbnRpYWwiXSwiaXNzdWVyIjoiZGlkOndlYjp1bmNlZmFjdC5naXRodWIuaW86cHJvamVjdC12Y2tpdDp0ZXN0LWFuZC1kZXZlbG9wbWVudCIsInZhbGlkRnJvbSI6IjIwMTAtMDEtMDFUMTk6MjM6MjRaIiwiY3JlZGVudGlhbFNjaGVtYSI6eyJpZCI6Imh0dHBzOi8vZXhhbXBsZS5vcmcvZXhhbXBsZXMvZGVncmVlLmpzb24iLCJ0eXBlIjoiSnNvblNjaGVtYSJ9LCJjcmVkZW50aWFsU3ViamVjdCI6eyJpZCI6ImRpZDpleGFtcGxlOjEyMyIsImRlZ3JlZSI6eyJ0eXBlIjoiQmFjaGVsb3JEZWdyZWUiLCJuYW1lIjoiQmFjaGVsb3Igb2YgU2NpZW5jZSBhbmQgQXJ0cyJ9fSwicmVuZGVyTWV0aG9kIjpbeyJ0ZW1wbGF0ZSI6IlBHUnBkaUJ6ZEhsc1pUMGlkMmxrZEdnNk16QXdjSGc3SUdobGFXZG9kRG94TURCd2VEc2dZbTl5WkdWeU9pQXljSGdnYzI5c2FXUWdZbXhoWTJzN0lIUmxlSFF0WVd4cFoyNDZZMlZ1ZEdWeUlqNEtJQ0E4WkdsMlBnb2dJQ0FnVkdocGN5QkNZV05vWld4dmNpQnZaaUJUWTJsbGJtTmxJR0Z1WkNCQmNuUnpJR2x6SUdOdmJtWmxjbkpsWkNCMGJ3b2dJRHd2WkdsMlBnb2dJRHh6ZEhKdmJtY2djM1I1YkdVOUltWnZiblF0YzJsNlpUb2dNVFp3ZUNJK0NpQWdJQ0JLWVc1bElGTnRhWFJvQ2lBZ1BDOXpkSEp2Ym1jK0NpQWdQR1JwZGo0S0lDQWdJR0o1SUVWNFlXMXdiR1VnVlc1cGRtVnljMmwwZVM0S0lDQThMMlJwZGo0S1BDOWthWFkrIiwidHlwZSI6IldlYlJlbmRlcmluZ1RlbXBsYXRlMjAyMiJ9XSwiaXNzdWFuY2VEYXRlIjoiMjAyNC0wOS0zMFQwODozMToxNi44ODhaIn0.CCWSfHZ4sDl5HNXX4rHFaXky3MxFIjaILcxPdN5w4LTLhRHo-aTxwQ3FvafwvS6oPXw-JkQgXbZdHiy2qsuqBw"
    },
    };

    const context = {};

    // Call the renderCredential method
    const result: IRenderResult = await renderer.renderCredential(
      args,
      context as IRendererContext,
    );

    // Verify the result
    expect(result.documents).toEqual([
      {
        renderedTemplate:
          'UEdScGRpQnpkSGxzWlQwaWQybGtkR2c2TXpBd2NIZzdJR2hsYVdkb2REb3hNREJ3ZURzZ1ltOXlaR1Z5T2lBeWNIZ2djMjlzYVdRZ1lteGhZMnM3SUhSbGVIUXRZV3hwWjI0NlkyVnVkR1Z5SWo0S0lDQThaR2wyUGdvZ0lDQWdWR2hwY3lCQ1lXTm9aV3h2Y2lCdlppQlRZMmxsYm1ObElHRnVaQ0JCY25SeklHbHpJR052Ym1abGNuSmxaQ0IwYndvZ0lEd3ZaR2wyUGdvZ0lEeHpkSEp2Ym1jZ2MzUjViR1U5SW1admJuUXRjMmw2WlRvZ01UWndlQ0krQ2lBZ0lDQktZVzVsSUZOdGFYUm9DaUFnUEM5emRISnZibWMrQ2lBZ1BHUnBkajRLSUNBZ0lHSjVJRVY0WVcxd2JHVWdWVzVwZG1WeWMybDBlUzRLSUNBOEwyUnBkajRLUEM5a2FYWSs=',
        type: 'WebRenderingTemplate2022',
      },
    ]);
  });

  describe('with a caller-supplied document loader', () => {
    const W3C_CREDENTIALS_V2 = 'https://www.w3.org/ns/credentials/v2';
    const UNTP_CONTEXT_0_8_0 =
      'https://vocabulary.uncefact.org/untp/0.8.0/context/';

    // The core-types credential type follows the VC Data Model 1.1 and
    // requires issuanceDate, which this VC Data Model 2.0 credential does
    // not carry.
    const productPassport = {
      '@context': [W3C_CREDENTIALS_V2, UNTP_CONTEXT_0_8_0],
      id: 'urn:uuid:5b1f2c9e-7c1d-4b8e-9f43-1a2b3c4d5e6f',
      type: ['VerifiableCredential', 'DigitalProductPassport'],
      issuer: 'did:web:issuer.example.com',
      validFrom: '2026-01-01T00:00:00Z',
      credentialSubject: {
        id: 'https://id.example.com/product/12345',
        type: ['Product'],
        name: 'Example traction battery',
      },
      renderMethod: [{ type: 'RenderTemplate2024', template: 'unused' }],
    } as unknown as UnsignedCredential;

    // A stand-in served at the UNTP 0.8.0 context address. It defines only
    // the terms this credential uses beyond the W3C context, at example
    // IRIs, so it is not the published context.
    const untpContextStandIn = {
      '@context': {
        DigitalProductPassport:
          'https://vocabulary.example.com/untp#DigitalProductPassport',
        Product: 'https://vocabulary.example.com/untp#Product',
        RenderTemplate2024:
          'https://vocabulary.example.com/untp#RenderTemplate2024',
        template: 'https://vocabulary.example.com/untp#template',
      },
    };

    const servedContexts: Record<string, unknown> = {
      [W3C_CREDENTIALS_V2]: credentialsV2Context,
      [UNTP_CONTEXT_0_8_0]: untpContextStandIn,
    };

    const networkBlocked = () => {
      throw new Error('network access is blocked in this test');
    };
    // jsonld's documentLoaders.node and documentLoaders.xhr are factories;
    // the built-in loader creates one on every call.
    const loaders = jsonld.documentLoaders;
    const originalLoaders = { node: loaders.node, xhr: loaders.xhr };
    const originalFetch = global.fetch;
    let networkLoader: jest.Mock;
    let nodeLoaderFactory: jest.Mock;
    let xhrLoaderFactory: jest.Mock;
    let fetchSpy: jest.Mock;

    beforeEach(() => {
      networkLoader = jest.fn(networkBlocked);
      nodeLoaderFactory = jest.fn(() => networkLoader);
      xhrLoaderFactory = jest.fn(() => networkLoader);
      fetchSpy = jest.fn(networkBlocked);
      loaders.node = nodeLoaderFactory;
      loaders.xhr = xhrLoaderFactory;
      global.fetch = fetchSpy as unknown as typeof fetch;
    });

    afterEach(() => {
      loaders.node = originalLoaders.node;
      loaders.xhr = originalLoaders.xhr;
      global.fetch = originalFetch;
    });

    const expectNoNetworkAttempt = () => {
      expect(networkLoader).not.toHaveBeenCalled();
      expect(fetchSpy).not.toHaveBeenCalled();
    };

    // Protects: a caller holding bundled contexts can render a credential
    // whose context host refuses the context. The loader's call list shows
    // the renderer asked the supplied loader for both contexts, and the
    // network stubs show it made no network attempt.
    it('renders with contexts served only by the supplied loader', async () => {
      const documentLoader = jest.fn<DocumentLoader>(async (url) => {
        if (!(url in servedContexts)) {
          throw new Error(`unexpected context ${url}`);
        }
        return {
          contextUrl: null,
          documentUrl: url,
          document: servedContexts[url],
        };
      });
      const rendererWithLoader = new Renderer({
        providers: { WebRenderingTemplate2022: MockWebRenderingTemplate2022 },
        defaultProvider: 'WebRenderingTemplate2022',
        documentLoader,
      });

      const result = await rendererWithLoader.renderCredential(
        { credential: productPassport },
        {} as IRendererContext,
      );

      expect(result.documents).toHaveLength(1);
      expect(documentLoader.mock.calls.map(([url]) => url).sort()).toEqual(
        [UNTP_CONTEXT_0_8_0, W3C_CREDENTIALS_V2].sort(),
      );
      expectNoNetworkAttempt();
    });

    // Protects: a caller sees a context failure as a failed render, and the
    // renderer does not retry the context through the network behind the
    // caller's back.
    it('rejects when the supplied loader rejects, without a network attempt', async () => {
      const loaderError = new Error('context host refused the request');
      const documentLoader = jest.fn<DocumentLoader>(async () => {
        throw loaderError;
      });
      const rendererWithLoader = new Renderer({
        providers: { WebRenderingTemplate2022: MockWebRenderingTemplate2022 },
        defaultProvider: 'WebRenderingTemplate2022',
        documentLoader,
      });

      await expect(
        rendererWithLoader.renderCredential(
          { credential: productPassport },
          {} as IRendererContext,
        ),
      ).rejects.toMatchObject({ details: { cause: loaderError } });
      expect(documentLoader).toHaveBeenCalled();
      expectNoNetworkAttempt();
    });

    const UNBUNDLED_CONTEXT = 'https://contexts.example.com/extension/v1';
    const unbundledContextDocument = {
      contextUrl: null,
      documentUrl: UNBUNDLED_CONTEXT,
      document: {
        '@context': {
          extensionNote: 'https://contexts.example.com/vocab#extensionNote',
        },
      },
    };
    const serveUnbundledContextFromNetwork = () => {
      networkLoader.mockImplementation(async (url) => {
        if (url !== UNBUNDLED_CONTEXT) {
          networkBlocked();
        }
        return unbundledContextDocument;
      });
    };

    // The built-in loader fetches through jsonld's XMLHttpRequest loader when
    // jsonld has registered one (in a browser) and through its Node loader
    // otherwise. The setup above registers both factories, so the Node case
    // removes the XMLHttpRequest one. Returns the factory the case expects.
    const selectPlatform = (platform: 'browser' | 'Node') => {
      if (platform === 'Node') {
        loaders.xhr = undefined;
        return nodeLoaderFactory;
      }
      return xhrLoaderFactory;
    };

    // Protects: a renderer built without a loader serves its bundled
    // contexts from the bundle and fetches only the context it does not
    // bundle, in a browser and under Node.
    it.each(['browser', 'Node'] as const)(
      'uses the built-in loader when none is supplied (%s)',
      async (platform) => {
        const platformLoaderFactory = selectPlatform(platform);
        serveUnbundledContextFromNetwork();
        const credential = {
          ...universityDegreeCredential,
          '@context': [
            ...universityDegreeCredential['@context'],
            UNBUNDLED_CONTEXT,
          ],
        };

        const result = await rendererMockProvider.renderCredential(
          { credential },
          {} as IRendererContext,
        );

        expect(result.documents).toHaveLength(1);
        expect(platformLoaderFactory).toHaveBeenCalled();
        expect(networkLoader.mock.calls).toEqual([[UNBUNDLED_CONTEXT]]);
        expect(fetchSpy).not.toHaveBeenCalled();
      },
    );

    // Protects: a caller whose loader ends with the exported built-in loader
    // still gets the contexts it does not hold from the network, in a
    // browser and under Node.
    it.each(['browser', 'Node'] as const)(
      'exports the built-in loader, which fetches contexts it does not bundle (%s)',
      async (platform) => {
        const platformLoaderFactory = selectPlatform(platform);
        serveUnbundledContextFromNetwork();

        await expect(defaultDocumentLoader(UNBUNDLED_CONTEXT)).resolves.toEqual(
          unbundledContextDocument,
        );
        expect(platformLoaderFactory).toHaveBeenCalled();
        expect(networkLoader.mock.calls).toEqual([[UNBUNDLED_CONTEXT]]);
        expect(fetchSpy).not.toHaveBeenCalled();
      },
    );

    // Protects: a caller wrapping the exported built-in loader gets a
    // bundled context back with its own address as the document URL, which
    // jsonld uses as the base for relative references inside it.
    it('exports the built-in loader, which serves bundled contexts', async () => {
      await expect(defaultDocumentLoader(W3C_CREDENTIALS_V2)).resolves.toEqual({
        contextUrl: null,
        documentUrl: W3C_CREDENTIALS_V2,
        document: credentialsV2Context,
      });
      expectNoNetworkAttempt();
    });
  });
});
