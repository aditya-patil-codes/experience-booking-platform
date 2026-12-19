import { env } from "./config";
import { app } from "./app";
import { startReconcileJob } from "./jobs/reconcile";

app.listen(env.PORT, () => console.log(`API listening on :${env.PORT}`));
startReconcileJob();
