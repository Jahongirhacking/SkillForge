export type PaginatedQuery<T> = T & {
  page: number;
  limit: number;
  skip: number;
};
