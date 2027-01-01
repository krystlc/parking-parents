import { afterEach, beforeEach, expect } from "vitest";

const blocked: string[] = [];

/** The requests that had no stub. The list is empty after this call. */
export const takeBlockedRequests = () => blocked.splice(0);

// No test sends a request to a real service. A test replaces `fetch` with a stub when it needs an answer.
beforeEach(() => {
  globalThis.fetch = async (input) => {
    const url = input instanceof Request ? input.url : String(input);
    blocked.push(url);
    throw new Error(`No stub for ${url}`);
  };
});

// The code under test can catch the error. The test must fail also in this case.
afterEach(() => {
  expect(takeBlockedRequests(), "requests without a stub").toEqual([]);
});
