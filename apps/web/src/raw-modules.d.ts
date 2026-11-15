/**
 * `?raw` imports, which Vite resolves to the file's text.
 *
 * Used where a file's contents are data rather than code - the web manifest parses
 * `theme.css` for its two colours. TypeScript has no idea what the suffix means, so the
 * module shape is declared here.
 */
declare module '*?raw' {
  const content: string;
  export default content;
}
