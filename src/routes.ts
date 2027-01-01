export const HELP_SLUG = "help";
export const CREATE_SLUG = "create";
export const WORDS_SLUG = "words";
/** Folder of the readings added by the user. */
export const OWN_SLUG = "own";
/** Page names that a reading cannot use. */
export const RESERVED_SLUGS: readonly string[] = [
  HELP_SLUG,
  CREATE_SLUG,
  WORDS_SLUG,
  OWN_SLUG,
];

export const listPath = (source: string, target: string): string =>
  `/${source}/${target}/`;
export const pagePath = (
  source: string,
  target: string,
  slug: string,
): string => `/${source}/${target}/${slug}/`;
export const ownReadingPath = ({
  source,
  target,
  slug,
}: {
  source: string;
  target: string;
  slug: string;
}): string => `/${source}/${target}/${OWN_SLUG}/${slug}/`;
