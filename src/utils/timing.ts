// Speed-aware timing. Scenes call `wait(ms)` and the active speed setting
// scales it (Fast = 2x). Returns a Promise<void> that resolves after the delay
// or rejects with `AbortError` if the AbortSignal fires — letting scenes bail
// out cleanly when the user restarts mid-flow.

export type Speed = "normal" | "fast";

const SPEED_FACTOR: Record<Speed, number> = {
  normal: 1,
  fast: 0.5,
};

export function scaleMs(ms: number, speed: Speed): number {
  return Math.max(0, Math.round(ms * SPEED_FACTOR[speed]));
}

export function wait(ms: number, speed: Speed, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const handle = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, scaleMs(ms, speed));
    const onAbort = () => {
      window.clearTimeout(handle);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

// Run a sequence of (label, ms) steps, calling `onEnter(label, index)` each
// time we reach a step. Bails out cleanly on abort.
export async function runSequence<L extends string>(
  steps: ReadonlyArray<{ label: L; ms: number }>,
  speed: Speed,
  onEnter: (label: L, index: number) => void,
  signal?: AbortSignal,
) {
  for (let i = 0; i < steps.length; i++) {
    if (signal?.aborted) return;
    onEnter(steps[i].label, i);
    if (i < steps.length - 1) {
      try {
        await wait(steps[i].ms, speed, signal);
      } catch {
        return; // aborted
      }
    }
  }
}
