import { beforeEach, describe, expect, it, vi } from "vitest";
import app from "../../worker/index.ts";

const EMAIL = "parent@example.com";
const KEY = "canary-123";
const env = {
  RESEND_API_KEY: KEY,
  RESEND_AUDIENCE_ID: "audience-1",
  NEWSLETTER_LIMITER: { limit: vi.fn(async (_options: { key: string }) => ({ success: true })) },
} satisfies Env;
const { limit } = env.NEWSLETTER_LIMITER;

const resend = vi.fn<typeof fetch>();
const log = vi.spyOn(console, "error");

const answer = (status: number, body: unknown) => Response.json(body, { status });
const resendError = (statusCode: number, name: string, message: string) =>
  answer(statusCode, { statusCode, name, message });

const post = (body: unknown, headers: Record<string, string> = {}) =>
  app.request(
    "/api/newsletter",
    {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    },
    env,
  );
const signUp = () => post({ email: EMAIL });

beforeEach(() => {
  resend.mockReset().mockImplementation(async () => answer(201, { object: "contact", id: "contact-1" }));
  limit.mockReset().mockResolvedValue({ success: true });
  log.mockReset();
  globalThis.fetch = resend;
});

describe("signup", () => {
  it("adds the address one time", async () => {
    const response = await signUp();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, message: "Welcome to the family! Check your inbox soon." });

    expect(resend).toHaveBeenCalledOnce();
    const [url, init] = resend.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/audiences/audience-1/contacts");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("authorization")).toBe(`Bearer ${KEY}`);
    expect(JSON.parse(String(init?.body))).toEqual({ email: EMAIL, unsubscribed: false });
  });

  it("accepts a content type with a character set", async () => {
    expect((await post({ email: EMAIL }, { "content-type": "application/json; charset=utf-8" })).status).toBe(200);
  });

  it.each([
    ["status 409", () => resendError(409, "conflict", "Conflict")],
    ["the text `already exists`", () => resendError(422, "validation_error", "Contact already exists")],
  ])("tells a person who is on the list: %s", async (_, result) => {
    resend.mockImplementation(async () => result());
    const response = await signUp();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: false, message: "You're already on the list! ❤️" });
  });

  it.each([
    ["status 401", async () => resendError(401, "invalid_api_key", "API key is invalid")],
    ["status 422 for incorrect input", async () => resendError(422, "validation_error", "Invalid field")],
    ["status 500", async () => resendError(500, "internal_server_error", "Error")],
    ["an error without a body", async () => answer(500, null)],
    ["a network error", () => Promise.reject(new TypeError("fetch failed"))],
  ])("reports a failure: %s", async (_, result) => {
    resend.mockImplementation(result);
    const response = await signUp();
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, message: "Could not sign you up at this time." });
  });
});

describe("incorrect requests", () => {
  it.each([{}, { email: "" }, { email: "not-an-email" }, { email: [EMAIL] }, [], "{", ""])(
    "rejects the body %j",
    async (body) => {
      const response = await post(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ ok: false, message: "Invalid email address" });
      expect(resend).not.toHaveBeenCalled();
    },
  );

  it.each(["text/plain", "application/x-www-form-urlencoded", "application/jsonp"])(
    "rejects the content type %s",
    async (type) => {
      const response = await post({ email: EMAIL }, { "content-type": type });
      expect(response.status).toBe(415);
      expect(await response.json()).toMatchObject({ ok: false });
      expect(resend).not.toHaveBeenCalled();
    },
  );

  it("rejects a body of more than 1024 bytes", async () => {
    const bodyOf = (size: number) => {
      const body = JSON.stringify({ email: EMAIL, text: "" });
      return body.replace('"text":""', `"text":"${"x".repeat(size - body.length)}"`);
    };
    expect((await post(bodyOf(1024))).status).toBe(200);
    resend.mockClear();

    const response = await post(bodyOf(1025));
    expect(response.status).toBe(413);
    expect(await response.json()).toMatchObject({ ok: false });
    expect(resend).not.toHaveBeenCalled();
  });

  it("answers with JSON for a different method or path", async () => {
    const method = await app.request("/api/newsletter", {}, env);
    expect(method.status).toBe(405);
    expect(method.headers.get("allow")).toBe("POST");
    expect(await method.json()).toMatchObject({ ok: false });

    const path = await app.request("/api/nope", {}, env);
    expect(path.status).toBe(404);
    expect(await path.json()).toMatchObject({ ok: false });
  });
});

describe("rate limit", () => {
  it("uses the address of the client and does not call Resend above the limit", async () => {
    limit.mockResolvedValue({ success: false });
    const response = await post({ email: EMAIL }, { "cf-connecting-ip": "192.0.2.1" });
    expect(response.status).toBe(429);
    expect(await response.json()).toMatchObject({ ok: false });
    expect(limit).toHaveBeenCalledExactlyOnceWith({ key: "192.0.2.1" });
    expect(resend).not.toHaveBeenCalled();
  });

  it("counts a request with an incorrect address", async () => {
    await post({ email: "not-an-email" });
    expect(limit).toHaveBeenCalledOnce();
  });
});

describe("private data", () => {
  it("logs the name and the status of a Resend error, without the address and the key", async () => {
    resend.mockImplementation(async () => resendError(403, "invalid_access", `${EMAIL} is not permitted for ${KEY}`));
    const body = await (await signUp()).text();
    const logged = JSON.stringify(log.mock.calls);
    expect(logged).toContain("invalid_access");
    expect(logged).toContain("403");
    for (const text of [logged, body]) {
      expect(text).not.toContain(EMAIL);
      expect(text).not.toContain(KEY);
    }
  });

  it("does not show an unexpected error", async () => {
    limit.mockRejectedValue(new Error(`failure for ${EMAIL}`));
    const response = await signUp();
    expect(response.status).toBe(500);
    expect(await response.text() + JSON.stringify(log.mock.calls)).not.toContain(EMAIL);
  });
});
