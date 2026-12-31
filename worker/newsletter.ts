import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { Resend } from "resend";
import { z } from "zod";

const MAX_BODY_BYTES = 1024;
const RESEND_TIMEOUT_MS = 10_000;

const signupSchema = z.object({ email: z.email() });

const fail = (c: Context, status: ContentfulStatusCode, message: string) => c.json({ ok: false, message }, status);

export const newsletter = new Hono<{ Bindings: Env }>();

newsletter.post(
  "/",
  async (c, next) => {
    const type = c.req.header("content-type")?.split(";")[0]?.trim().toLowerCase();
    // A browser asks for permission before it sends JSON to a different site, and this API gives no permission
    if (type !== "application/json") return fail(c, 415, "The content type must be application/json");
    await next();
  },
  bodyLimit({ maxSize: MAX_BODY_BYTES, onError: (c) => fail(c, 413, "The request is too large") }),
  async (c, next) => {
    const { success } = await c.env.NEWSLETTER_LIMITER.limit({ key: c.req.header("cf-connecting-ip") ?? "unknown" });
    if (!success) return fail(c, 429, "Too many requests. Please try again in a minute.");
    await next();
  },
  async (c) => {
    const input = signupSchema.safeParse(await c.req.json().catch(() => undefined));
    if (!input.success) return fail(c, 400, "Invalid email address");

    // The package returns an error and does not throw it
    const { data, error } = await new Resend(c.env.RESEND_API_KEY).contacts.create(
      { email: input.data.email, audienceId: c.env.RESEND_AUDIENCE_ID, unsubscribed: false },
      { signal: AbortSignal.timeout(RESEND_TIMEOUT_MS) },
    );
    if (data) return c.json({ ok: true, message: "Welcome to the family! Check your inbox soon." });

    if (error?.statusCode === 409 || error?.message?.includes("already exists")) {
      return fail(c, 200, "You're already on the list! ❤️");
    }
    // Do not log the message: it can contain the address
    console.error("Resend error", { name: error?.name, status: error?.statusCode });
    return fail(c, 502, "Could not sign you up at this time.");
  },
);

newsletter.all("/", (c) => {
  c.header("Allow", "POST");
  return fail(c, 405, "Method not allowed");
});
