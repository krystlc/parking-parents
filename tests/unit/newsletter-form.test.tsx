// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import NewsletterForm from "../../src/components/islands/NewsletterForm.tsx";

const ADDRESS = "parent@example.com";
const api = vi.fn<typeof fetch>();
const input = () => screen.getByLabelText<HTMLInputElement>("Email");
const send = () => fireEvent.submit(input().form!);

beforeEach(() => {
  api.mockReset();
  globalThis.fetch = api;
  render(<NewsletterForm />);
  fireEvent.change(input(), { target: { value: ADDRESS } });
});
afterEach(cleanup);

it("sends the address as JSON and replaces the form after a success", async () => {
  api.mockResolvedValue(Response.json({ ok: true, message: "Welcome" }));
  send();
  await screen.findByText("You're in the club!");
  expect(screen.getByRole("status").textContent).toContain("You're in the club!");
  expect(screen.queryByLabelText("Email")).toBeNull();
  expect(api).toHaveBeenCalledExactlyOnceWith("/api/newsletter", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADDRESS }),
  });
});

it.each<[string, () => Promise<Response>, string]>([
  ["ok: false", async () => Response.json({ ok: false, message: "You're already on the list!" }), "You're already on the list!"],
  ["status 502", async () => Response.json({ ok: false, message: "Not today" }, { status: 502 }), "Not today"],
  ["status 500 with ok: true", async () => Response.json({ ok: true }, { status: 500 }), "Could not sign you up at this time."],
  ["an answer that is not JSON", async () => new Response("<html>"), "Could not sign you up at this time."],
  ["a network error", async () => Promise.reject(new TypeError("Failed to fetch")), "Could not sign you up at this time."],
])("keeps the form and the address after %s", async (_name, answer, message) => {
  api.mockImplementation(answer);
  send();
  expect((await screen.findByRole("alert")).textContent).toBe(message);
  expect(input().value).toBe(ADDRESS);
  expect(screen.getByRole("status").textContent).toBe("");

  // A new try removes the old message
  api.mockResolvedValue(Response.json({ ok: true }));
  send();
  await screen.findByText("You're in the club!");
  expect(screen.queryByRole("alert")).toBeNull();
});

it("sends one request when a person sends again during the request", async () => {
  let answer!: (response: Response) => void;
  api.mockReturnValue(new Promise((resolve) => (answer = resolve)));
  send();
  send();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Subscribe" }).disabled).toBe(true);
  send();
  expect(api).toHaveBeenCalledTimes(1);
  answer(Response.json({ ok: true }));
  await screen.findByText("You're in the club!");
  expect(api).toHaveBeenCalledTimes(1);
});
