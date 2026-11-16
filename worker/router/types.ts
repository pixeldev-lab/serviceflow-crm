import type { RequestContextInterface, WorkspaceRequestContextInterface } from '../types';

export type HttpMethodType = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type PublicHandlerType = (context: RequestContextInterface) => Promise<Response> | Response;

export type WorkspaceHandlerType = (
  context: WorkspaceRequestContextInterface,
) => Promise<Response> | Response;

export interface PublicRouteInterface {
  method: HttpMethodType;
  path: string;
  scope: 'public';
  handler: PublicHandlerType;
}

export interface WorkspaceRouteInterface {
  method: HttpMethodType;
  path: string;
  scope: 'workspace';
  handler: WorkspaceHandlerType;
}

export type RouteType = PublicRouteInterface | WorkspaceRouteInterface;

export interface CompiledRouteInterface {
  route: RouteType;
  pattern: URLPattern;
}

export interface RouteMatchInterface {
  route: RouteType;
  params: Record<string, string | undefined>;
}
