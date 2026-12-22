// PKCE email login starts and finishes in one trusted HTTPS browser origin.
// A native WebView cannot share its verifier with an external browser.
const LAYOUT_ORIGIN = "https://layout-buildr.vercel.app";
const BUILDR_ORIGIN = "https://buildr-orcin.vercel.app";

export type AccountFlow = {
  inPlace: boolean;
  callbackUrl: string;
  signupPage: string;
  resetPage: string;
};

export function resolveAccountFlow(currentOrigin: string, isNative: boolean, configuredRedirect?: string): AccountFlow {
  let callbackUrl = `${LAYOUT_ORIGIN}/`;
  if (configuredRedirect) {
    try {
      const url = new URL(configuredRedirect);
      if (url.origin === LAYOUT_ORIGIN && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash) {
        callbackUrl = url.toString();
      }
    } catch {
      // A malformed or untrusted value does not change the production callback.
    }
  }
  return {
    inPlace: !isNative && currentOrigin === LAYOUT_ORIGIN,
    callbackUrl,
    signupPage: `${BUILDR_ORIGIN}/login?mode=signup&next=%2Fonboarding`,
    resetPage: `${BUILDR_ORIGIN}/login`,
  };
}

// The only UI transition to recovery mode is a PASSWORD_RECOVERY auth event
// with an authenticated session. Recheck the gate on password submission.
export function canCompleteRecovery(mode: string, flow: AccountFlow | null, hasSession: boolean): boolean {
  return mode === "recovery" && Boolean(flow?.inPlace) && hasSession;
}
