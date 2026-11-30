"use client";

import { useEffect, useSyncExternalStore } from "react";
import { authApi, type AuthOutcome } from "@/shared/api/auth-client";

// The login state shared by the header and the account pages. The backend
// session is the source of truth; this is only a cache of its last answer.

export type SessionState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; email: string };

let state: SessionState = { status: "loading" };
let loaded = false;
const listeners = new Set<() => void>();

function emit(next: SessionState) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Update the shared state from any auth response. */
export function applyOutcome(outcome: AuthOutcome) {
  if (outcome.kind === "authenticated") emit({ status: "authenticated", email: outcome.user.email });
  else if (outcome.kind !== "invalid") emit({ status: "anonymous" });
}

async function load() {
  // An unreachable API shows the logged-out state; every core feature works without login.
  applyOutcome(await authApi.session());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const loadingState: SessionState = { status: "loading" };

export function useSession(): SessionState {
  useEffect(() => {
    if (!loaded) {
      loaded = true;
      void load();
    }
  }, []);
  return useSyncExternalStore(subscribe, () => state, () => loadingState);
}
