async function pipe(
  bytes: Uint8Array<ArrayBuffer>,
  { readable, writable }: CompressionStream | DecompressionStream,
): Promise<Uint8Array<ArrayBuffer>> {
  const writer = writable.getWriter();
  // A failure is reported by the reading side.
  writer.write(bytes).catch(() => {});
  writer.close().catch(() => {});
  return new Uint8Array(await new Response(readable).arrayBuffer());
}

/** Makes a text smaller. The result is Base64, as localStorage keeps texts. */
export async function compress(text: string): Promise<string> {
  const bytes = await pipe(
    new TextEncoder().encode(text),
    new CompressionStream("deflate-raw"),
  );
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

/** Fails when the data is damaged. */
export async function decompress(data: string): Promise<string> {
  const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(
    await pipe(bytes, new DecompressionStream("deflate-raw")),
  );
}
