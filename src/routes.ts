export const HELP_SLUG = "help";
export const CREATE_SLUG = "create";
export const WORDS_SLUG = "words";
/** Page names that a reading cannot use. */
export const RESERVED_SLUGS: readonly string[] = [
  HELP_SLUG,
  CREATE_SLUG,
  WORDS_SLUG,
];

export const listPath = (source: string, target: string): string =>
  `/${source}/${target}/`;
export const pagePath = (
  source: string,
  target: string,
  slug: string,
): string => `/${source}/${target}/${slug}/`;
