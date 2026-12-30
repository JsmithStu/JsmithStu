// A separate flag per action makes replays idempotent and lets tabs share changes.
const prefix = "handshake-activity-demo.v1.";
export const flags = ["saved", "submitted", "opened", "reported"];

export function makeStore(storage) {
  const memory = new Map();
  const key = (jobId, flag) => prefix + jobId + "." + flag;
  return {
    read(jobId, flag) {
      const name = key(jobId, flag);
      try {
        if (storage) return storage.getItem(name) === "1";
      } catch { /* The demo still works if browser storage is unavailable. */ }
      return memory.get(name) === true;
    },
    write(jobId, flag, enabled = true) {
      const name = key(jobId, flag);
      memory.set(name, enabled);
      try {
        if (enabled) storage?.setItem(name, "1");
        else storage?.removeItem(name);
      } catch { storage = null; }
    }
  };
}

export function activityFor(job, store) {
  const native = job.route === "native";
  const metricFlag = native ? "submitted" : "opened";
  const total = job.baseline === null ? null : job.baseline + Number(store.read(job.id, metricFlag));
  return {
    total,
    hasApplied: store.read(job.id, native ? "submitted" : "reported"),
    isEarly: native && total !== null && total < 10
  };
}

export function recordAction(job, store, action) {
  if (job.route === "native" && action === "submit") store.write(job.id, "submitted");
  if (job.route === "external" && action === "open") store.write(job.id, "opened");
  if (job.route === "external" && action === "report" && store.read(job.id, "opened")) {
    store.write(job.id, "reported");
  }
}

export function resetDemo(jobs, store) {
  for (const job of jobs) {
    for (const flag of flags) store.write(job.id, flag, false);
  }
}
