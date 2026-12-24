export function buildSrcSet(src: string, widths: number[] = [448, 828]): string | undefined {
  if (src.startsWith("/_next/image?")) {
    return widths
      .map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`)
      .join(", ");
  }
  return undefined;
}

export function slugifyService(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

