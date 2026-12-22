import test from "node:test";
import assert from "node:assert/strict";
import { resolveAccountFlow, canCompleteRecovery } from "../src/lib/account-flow.ts";

const web = "https://layout-buildr.vercel.app";

test("production Layout web signup and password reset use the same approved HTTPS origin", () => {
  assert.deepEqual(resolveAccountFlow(web, false, web), {
    inPlace: true, callbackUrl: web + "/",
    signupPage: "https://buildr-orcin.vercel.app/login?mode=signup&next=%2Fonboarding",
    resetPage: "https://buildr-orcin.vercel.app/login",
  });
});

test("native, localhost and preview hosts cannot generate origin-dependent email actions", () => {
  for (const [origin, native] of [[web, true], ["https://localhost", true], ["http://localhost:3000", false], ["https://preview.vercel.app", false], ["https://layout-buildr.vercel.app.example.com", false]] as const) {
    const flow = resolveAccountFlow(origin, native);
    assert.equal(flow.inPlace, false);
    assert.equal(flow.callbackUrl, web + "/");
    assert.ok(flow.signupPage.startsWith("https://buildr-orcin.vercel.app/login?"));
    assert.equal(flow.resetPage, "https://buildr-orcin.vercel.app/login");
  }
});

test("invalid configured redirect values cannot send email tokens to untrusted destinations", () => {
  for (const value of ["not a URL", "http://layout-buildr.vercel.app/", "https://layout-buildr.vercel.app.evil.test/", "https://person@layout-buildr.vercel.app/", web + "/other?next=x", web + "/#fake"]) {
    assert.equal(resolveAccountFlow(web, false, value).callbackUrl, web + "/");
  }
});

test("password update is restricted to canonical browser recovery with an authenticated session", () => {
  const flow = resolveAccountFlow(web, false);
  assert.equal(canCompleteRecovery("recovery", flow, true), true);
  assert.equal(canCompleteRecovery("recovery", flow, false), false);
  assert.equal(canCompleteRecovery("signin", flow, true), false);
  assert.equal(canCompleteRecovery("signup", flow, true), false);
  assert.equal(canCompleteRecovery("recovery", resolveAccountFlow(web, true), true), false);
  assert.equal(canCompleteRecovery("recovery", null, true), false);
});
