/** Set by vite.config.ts at build time (define). */
declare const __SEDID_VERSION__: { tag: string | null; describe: string | null };

/**
 * The SEDid version of this build. tag = an official build of a release (a clean checkout at a v* tag, e.g. "v0.2.0");
 * null = a development build. describe = git's name of the code ("v0.2.0-53-geea7a72", "-dirty" with uncommitted
 * changes), null when the build could not tell.
 */
export const APP_VERSION = __SEDID_VERSION__;
