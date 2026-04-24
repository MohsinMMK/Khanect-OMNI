export function oklchAlpha(color: string, alpha: number | string): string {
  return color.replace(")", ` / ${alpha})`);
}
