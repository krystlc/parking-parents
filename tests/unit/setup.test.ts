import { expect, it } from "vitest";
import { takeBlockedRequests } from "../setup.ts";

it("blocks and records a request that has no stub", async () => {
  await expect(fetch("https://api.resend.com/audiences")).rejects.toThrow("No stub for https://api.resend.com/audiences");
  // The setup file fails each test that leaves a request in this list
  expect(takeBlockedRequests()).toEqual(["https://api.resend.com/audiences"]);
});
