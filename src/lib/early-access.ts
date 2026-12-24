/**
 * When `true`, all public routes redirect non-admin visitors to `/early-access`.
 * Signed-in admin users (`isAdmin === true`) retain full access to all pages.
 * Set to `false` when ready to launch publicly.
 */
export const EARLY_ACCESS_MODE = false;
