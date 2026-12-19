import { reconcilePayments, type ReconcileResult } from "../services/payments";

export const RECONCILE_EVERY_MS = 5 * 60_000;

// Only log a run that found something, so the logs stay quiet when all is well.
export function logReconcile(result: ReconcileResult) {
  const found = Object.keys(result.outcomes).length > 0 || result.abandoned > 0 || result.errors > 0;
  if (found) console.log("Reconcile:", JSON.stringify(result));
}

// Runs reconciliation on a timer inside the API process.
// Safe to run on several servers at once: handlePaymentEvent claims each payment only once.
export function startReconcileJob(everyMs = RECONCILE_EVERY_MS) {
  let running = false;

  const run = async () => {
    if (running) return; // the last run is still going: skip, never overlap
    running = true;
    try {
      logReconcile(await reconcilePayments());
    } catch (err) {
      console.error("Reconcile run failed", err); // for example the database is down
    } finally {
      running = false;
    }
  };

  const timer = setInterval(run, everyMs);
  void run(); // once at startup too, to catch what was missed while the API was off
  return () => clearInterval(timer);
}
