import { Sparkles } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { buttonVariants } from "../ui/button.tsx";

const FAILURE = "Could not sign you up at this time.";

const INPUT =
  "w-full rounded-full border border-outline bg-surface-container-lowest px-4 py-2 placeholder:text-on-surface-variant";

/** Sends the address. Returns the message of the failure, or nothing after a success. */
async function signUp(email: string): Promise<string | undefined> {
  try {
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body: { ok?: unknown; message?: unknown } | null = await response.json();
    if (response.ok && body?.ok === true) return undefined;
    return typeof body?.message === "string" && body.message ? body.message : FAILURE;
  } catch {
    // No connection, or an answer that is not JSON
    return FAILURE;
  }
}

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "pending" | "done">("idle");
  const [error, setError] = useState<string>();
  // The state changes only at the next render. This value changes immediately, and stops a fast second send.
  const sending = useRef(false);
  const input = useRef<HTMLInputElement>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || !input.current) return;
    sending.current = true;
    setStatus("pending");
    setError(undefined);
    const failure = await signUp(input.current.value);
    sending.current = false;
    setError(failure);
    setStatus(failure === undefined ? "done" : "idle");
  }

  return (
    <div className="mx-auto max-w-md">
      {/* Always on the page, so that a screen reader reads the text when it appears */}
      <div role="status">
        {status === "done" && (
          <div className="text-center p-6 rounded-lg bg-tertiary-container text-on-tertiary-container">
            <Sparkles className="inline-block shrink-0 size-8 mb-2" />
            <strong className="block text-title-lg">You're in the club!</strong>
            <p className="mt-1">Check your inbox for the latest field reports soon.</p>
          </div>
        )}
      </div>

      {status !== "done" && (
        <>
          <strong className="block text-center text-title-lg text-on-surface">
            Want us to email you with the latest field reports?
          </strong>
          <form className="mt-6" onSubmit={send}>
            <div className="relative max-w-lg">
              <label className="sr-only" htmlFor="email">
                Email
              </label>
              {/* No `name`: a form that is sent before the script starts would put the address in the URL */}
              <input
                ref={input}
                id="email"
                type="email"
                required
                readOnly={status === "pending"}
                autoComplete="email"
                placeholder="john@doe.com"
                className={INPUT}
              />
              <button
                type="submit"
                disabled={status === "pending"}
                className={`${buttonVariants()} absolute end-1 top-1/2 -translate-y-1/2`}
              >
                Subscribe
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-center text-error font-bold">
                {error}
              </p>
            )}
          </form>
        </>
      )}
    </div>
  );
}
