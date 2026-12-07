import { getStaticFiles } from 'remotion';

/** Returns true when a file under `public/` exists in the bundled static assets. */
export function hasPublicFile(relativePath: string): boolean {
  const normalized = relativePath.replace(/^\/+/, '');
  return getStaticFiles().some(
    (file) => file.name.replace(/^\/+/, '') === normalized
  );
}
