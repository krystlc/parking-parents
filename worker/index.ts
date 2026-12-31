import { Hono } from "hono";
import { newsletter } from "./newsletter.ts";

const app = new Hono<{ Bindings: Env }>();

app.route("/api/newsletter", newsletter);
app.notFound((c) => c.json({ ok: false, message: "Not found" }, 404));
app.onError((error, c) => {
  // The message can contain private data
  console.error("API error", { name: error.name });
  return c.json({ ok: false, message: "Something went wrong" }, 500);
});

export default app;
