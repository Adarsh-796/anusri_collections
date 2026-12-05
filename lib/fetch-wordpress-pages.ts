import "server-only";

const PAGE_CONCURRENCY = 3;

export async function fetchWordPressPages<T>(
  url: URL,
  parse: (data: unknown) => T[],
  options: { label: string; maxPages?: number; timeoutMs?: number; cache?: RequestCache },
): Promise<T[]> {
  const controller = new AbortController();
  let totalPages = 1;

  async function fetchPage(page: number) {
    const pageUrl = new URL(url);
    pageUrl.searchParams.set("page", String(page));
    const signal = options.timeoutMs
      ? AbortSignal.any([controller.signal, AbortSignal.timeout(options.timeoutMs)])
      : controller.signal;
    const response = await fetch(pageUrl, { signal, cache: options.cache });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`${options.label} request failed: ${response.status}`);
    }
    if (page === 1) {
      const header = response.headers.get("X-WP-TotalPages");
      if (!header || !/^\d+$/.test(header) || !Number.isSafeInteger(Number(header)) ||
          Number(header) > (options.maxPages ?? Number.MAX_SAFE_INTEGER)) {
        throw new Error(`Invalid pagination for ${options.label}`);
      }
      totalPages = Number(header);
    }
    return parse(await response.json());
  }

  try {
    const items = await fetchPage(1);
    async function fetchBatch(start: number): Promise<void> {
      if (start > totalPages) return;
      const length = Math.min(PAGE_CONCURRENCY, totalPages - start + 1);
      const pages = await Promise.all(Array.from({ length }, (_, i) => fetchPage(start + i)));
      for (const page of pages) items.push(...page);
      return fetchBatch(start + length);
    }
    await fetchBatch(2);
    return items;
  } catch (error) {
    controller.abort();
    throw error;
  }
}
