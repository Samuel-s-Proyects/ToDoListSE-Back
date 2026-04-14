export interface NormalizedError {
  code: string;
  message: string;
  details: unknown[];
  traceId?: string;
}

export interface PageInfo {
  hasNextPage: boolean;
  nextCursor: string | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  pageInfo: PageInfo;
}
