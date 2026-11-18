export interface ApiStubRequestInterface {
  method: string;
  path: string;
  pathParams: Record<string, string>;
  query: URLSearchParams;
  body: unknown;
}

/** A handler returns a Response or any value to send as JSON with status 200. */
export type ApiStubHandlerType = (request: ApiStubRequestInterface) => unknown;

/** `'GET /api/clients/:id'` → handler. */
export type ApiStubRoutesType = Record<string, ApiStubHandlerType>;
