import type { LoaderFunctionArgs } from "react-router";
import { loadReading } from "../content/library.ts";
import type { Reading } from "../domain/reading.ts";

export async function readingLoader({
  params,
}: LoaderFunctionArgs): Promise<Reading> {
  const { source = "", target = "", slug = "" } = params;
  const reading = await loadReading(source, target, slug);
  if (!reading) throw new Response(null, { status: 404 });
  return reading;
}
