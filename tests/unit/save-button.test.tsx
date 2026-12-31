// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import SaveButton from "../../src/components/islands/SaveButton.tsx";

const KEY = "park-scout-favorites";
const button = () => screen.getByRole("button", { name: "Save" });
const isSaved = () => button().getAttribute("aria-pressed") === "true";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

it("shows a favorite from the old site", () => {
  localStorage.setItem(KEY, '["parks/parks/branchton-park/index.md"]');
  render(<SaveButton slug="branchton-park" />);
  expect(isSaved()).toBe(true);
});

it("saves the park, keeps it for the next page, and removes it", () => {
  render(<SaveButton slug="branchton-park" />);
  expect(isSaved()).toBe(false);
  fireEvent.click(button());
  expect(isSaved()).toBe(true);

  cleanup();
  render(<SaveButton slug="branchton-park" />);
  expect(isSaved()).toBe(true);
  fireEvent.click(button());
  expect(isSaved()).toBe(false);
  expect(localStorage.getItem(KEY)).toBe("[]");
});

it("works with damaged storage", () => {
  localStorage.setItem(KEY, "{damaged");
  render(<SaveButton slug="branchton-park" />);
  expect(isSaved()).toBe(false);
  fireEvent.click(button());
  expect(isSaved()).toBe(true);
});

it("stays visible and not saved when the browser blocks storage", () => {
  const access = vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new DOMException("Access is denied for this document.", "SecurityError");
  });
  render(<SaveButton slug="branchton-park" />);
  expect(isSaved()).toBe(false);
  fireEvent.click(button());
  expect(isSaved()).toBe(false);
  expect(access).toHaveBeenCalledTimes(2);
});
