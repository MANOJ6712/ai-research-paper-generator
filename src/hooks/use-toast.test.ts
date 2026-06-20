import { describe, it, expect } from "vitest";
import { reducer } from "./use-toast";

function makeToast(id: string, overrides = {}) {
  return { id, open: true, onOpenChange: () => {}, ...overrides };
}

describe("use-toast reducer", () => {
  describe("ADD_TOAST", () => {
    it("adds a toast to an empty list", () => {
      const state = { toasts: [] };
      const toast = makeToast("1");
      const next = reducer(state, { type: "ADD_TOAST", toast });

      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("1");
    });

    it("prepends new toast to the beginning", () => {
      const state = { toasts: [makeToast("1")] };
      const toast = makeToast("2");
      const next = reducer(state, { type: "ADD_TOAST", toast });

      expect(next.toasts[0].id).toBe("2");
    });

    it("enforces TOAST_LIMIT of 1", () => {
      const state = { toasts: [makeToast("1")] };
      const toast = makeToast("2");
      const next = reducer(state, { type: "ADD_TOAST", toast });

      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("2");
    });
  });

  describe("UPDATE_TOAST", () => {
    it("updates a matching toast by id", () => {
      const state = { toasts: [makeToast("1", { title: "Old" })] };
      const next = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "1", title: "New" },
      });

      expect(next.toasts[0].title).toBe("New");
    });

    it("does not modify non-matching toasts", () => {
      const state = { toasts: [makeToast("1", { title: "Original" })] };
      const next = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "999", title: "New" },
      });

      expect(next.toasts[0].title).toBe("Original");
    });

    it("merges partial updates", () => {
      const state = {
        toasts: [makeToast("1", { title: "Title", description: "Desc" })],
      };
      const next = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "1", description: "Updated Desc" },
      });

      expect(next.toasts[0].title).toBe("Title");
      expect(next.toasts[0].description).toBe("Updated Desc");
    });
  });

  describe("DISMISS_TOAST", () => {
    it("sets open to false for a specific toast", () => {
      const state = { toasts: [makeToast("1")] };
      const next = reducer(state, { type: "DISMISS_TOAST", toastId: "1" });

      expect(next.toasts[0].open).toBe(false);
    });

    it("sets open to false for all toasts when no toastId", () => {
      const state = {
        toasts: [makeToast("1"), makeToast("2")],
      };
      const next = reducer(state, { type: "DISMISS_TOAST" });

      expect(next.toasts.every((t) => t.open === false)).toBe(true);
    });

    it("does not affect non-matching toast", () => {
      const state = {
        toasts: [makeToast("1"), makeToast("2")],
      };
      const next = reducer(state, { type: "DISMISS_TOAST", toastId: "1" });

      expect(next.toasts[0].open).toBe(false);
      expect(next.toasts[1].open).toBe(true);
    });
  });

  describe("REMOVE_TOAST", () => {
    it("removes a specific toast by id", () => {
      const state = { toasts: [makeToast("1"), makeToast("2")] };
      const next = reducer(state, { type: "REMOVE_TOAST", toastId: "1" });

      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("2");
    });

    it("clears all toasts when toastId is undefined", () => {
      const state = { toasts: [makeToast("1"), makeToast("2")] };
      const next = reducer(state, { type: "REMOVE_TOAST", toastId: undefined });

      expect(next.toasts).toHaveLength(0);
    });

    it("does nothing if toast id not found", () => {
      const state = { toasts: [makeToast("1")] };
      const next = reducer(state, { type: "REMOVE_TOAST", toastId: "999" });

      expect(next.toasts).toHaveLength(1);
    });
  });
});
