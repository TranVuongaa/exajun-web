"use client";
import { useAuth } from "@clerk/nextjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { components } from "./schema";
export type Model = components["schemas"]["ModelDto"];
export type Owner = components["schemas"]["CatalogDto"];
export type Site = components["schemas"]["SiteDto"];
export type Robot = components["schemas"]["RobotDto"];
export type Group = components["schemas"]["GroupResponseDto"];
export type Registration = components["schemas"]["RequestDto"];
export type Audit = components["schemas"]["AuditDto"];
export type Profile = components["schemas"]["MeDto"];
export type Summary = components["schemas"]["SummaryDto"];
export type Notification = components["schemas"]["NotificationDto"];
export type Operation = components["schemas"]["OperationDto"];
export type Preview = components["schemas"]["PreviewDto"];
export type SearchResult = components["schemas"]["SearchResultDto"];
export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public requestId?: string,
  ) {
    super(message);
  }
}
export type ApiClient = {
  scope: string;
  request: <T>(
    path: string,
    options?: {
      method?: string;
      body?: unknown;
      key?: string;
      signal?: AbortSignal;
      download?: boolean;
    },
  ) => Promise<T>;
};
export function useRegistryApi(orgId: string): ApiClient {
  const { getToken, userId } = useAuth();
  const request = useCallback(
    async <T>(
      path: string,
      options: Parameters<ApiClient["request"]>[1] = {},
    ): Promise<T> => {
      const token = await getToken();
      if (!token)
        throw new ApiError(401, "Your session has expired. Sign in again.");
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };
      if (orgId) headers["X-Organization-Id"] = orgId;
      if (options.key) headers["Idempotency-Key"] = options.key;
      const multipart = options.body instanceof FormData;
      if (options.body !== undefined && !multipart)
        headers["Content-Type"] = "application/json";
      let response: Response;
      try {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/api/v1${path}`,
          {
            method: options.method ?? "GET",
            headers,
            body:
              options.body === undefined
                ? undefined
                : multipart
                  ? (options.body as FormData)
                  : JSON.stringify(options.body),
            cache: "no-store",
            signal: options.signal
              ? AbortSignal.any([options.signal, AbortSignal.timeout(15000)])
              : AbortSignal.timeout(15000),
          },
        );
      } catch (error) {
        if (options.signal?.aborted) throw error;
        throw new ApiError(
          503,
          navigator.onLine
            ? "The API did not respond. Retry shortly."
            : "You are offline. Displayed data may be stale.",
        );
      }
      if (!response.ok) {
        const error = (await response
          .json()
          .catch(() => ({ message: "Request failed." }))) as {
          message?: string;
          requestId?: string;
        };
        throw new ApiError(
          response.status,
          error.message ?? "Request failed.",
          error.requestId,
        );
      }
      if (response.status === 204) return undefined as T;
      return (
        options.download ? await response.blob() : await response.json()
      ) as T;
    },
    [getToken, orgId],
  );
  return useMemo(
    () => ({ scope: `${userId ?? ""}:${orgId}`, request }),
    [userId, orgId, request],
  );
}
export function useResource<T>(
  api: ApiClient,
  path: string | null,
  revision = 0,
  pollMs = 30000,
) {
  const key = `${api.scope}:${path}`;
  const [state, setState] = useState<{
    key: string;
    revision?: number;
    data?: T;
    error?: ApiError;
    updatedAt?: number;
  }>({ key: "" });
  useEffect(() => {
    if (!path) return;
    let stopped = false;
    let terminal = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    const fetchData = async () => {
      clearTimeout(timer);
      controller?.abort();
      controller = new AbortController();
      const signal = controller.signal;
      try {
        const data = await api.request<T>(path, { signal });
        failures = 0;
        if (
          path.startsWith("/certificate-operations/") &&
          data &&
          typeof data === "object" &&
          "status" in data &&
          ["succeeded", "failed"].includes(String(data.status))
        )
          terminal = true;
        if (!stopped && !signal.aborted)
          setState({ key, revision, data, updatedAt: Date.now() });
      } catch (error) {
        failures += 1;
        if (!stopped && !signal.aborted)
          setState((old) => ({
            key,
            revision,
            data:
              old.key === key &&
              (!(error instanceof ApiError) ||
                ![401, 403, 404].includes(error.status))
                ? old.data
                : undefined,
            updatedAt: old.key === key ? old.updatedAt : undefined,
            error:
              error instanceof ApiError
                ? error
                : new ApiError(503, "Unable to load data."),
          }));
      } finally {
        if (!stopped && !terminal && !signal.aborted)
          timer = setTimeout(
            resume,
            Math.min(pollMs * 2 ** Math.min(failures, 4), 60000),
          );
      }
    };
    const resume = () => {
      clearTimeout(timer);
      if (stopped || terminal) return;
      if (document.visibilityState === "visible") void fetchData();
      else timer = setTimeout(resume, pollMs);
    };
    void fetchData();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    return () => {
      stopped = true;
      controller?.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
    };
  }, [api, path, key, revision, pollMs]);
  const current = state.key === key ? state : undefined;
  return {
    data: current?.data,
    error: current?.error,
    updatedAt: current?.updatedAt,
    loading: !!path && !current,
    refreshing: !!path && !!current && current.revision !== revision,
  };
}
export async function catalog<T>(
  api: ApiClient,
  path: string,
  signal?: AbortSignal,
): Promise<T[]> {
  const first = await api.request<Page<T>>(`${path}?pageSize=100`, { signal });
  const items = [...first.items];
  for (let page = 2; items.length < first.total; page++) {
    const next = await api.request<Page<T>>(
      `${path}?pageSize=100&page=${page}`,
      { signal },
    );
    items.push(...next.items);
    if (!next.items.length) break;
  }
  return items;
}
