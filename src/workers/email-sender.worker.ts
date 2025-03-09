async function startWorkerEmail() {
  try {
    while (true) {
      console.log("Kubernetes environment variable:", process.env.WORKER_TYPE);
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  } catch (error) {
    console.error("Worker error:", error);
    startWorkerEmail();
  }
}

startWorkerEmail().catch((error) => {
  console.error("Fatal worker error:", error);
  process.exit(1);
});
