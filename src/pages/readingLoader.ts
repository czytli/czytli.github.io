import type { LoaderFunctionArgs } from "react-router";
import { loadReading } from "../content/library.ts";
import type { Reading } from "../domain/reading.ts";
import { loadOwnReading } from "../storage/ownReadings.ts";

const loaderFrom =
  (load: typeof loadReading) =>
  async ({ params }: LoaderFunctionArgs): Promise<Reading> => {
    const { source = "", target = "", slug = "" } = params;
    const reading = await load(source, target, slug);
    if (!reading) throw new Response(null, { status: 404 });
    return reading;
  };

export const readingLoader = loaderFrom(loadReading);
export const ownReadingLoader = loaderFrom(loadOwnReading);
