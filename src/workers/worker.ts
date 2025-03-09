async function startWorker() {
  try {
    while (true) {
      console.log("Kubernetes environment variable:", process.env.WORKER_TYPE);
      await new Promise((resolve) => setTimeout(resolve, 5000)); // 5 second delay
    }
  } catch (error) {
    console.error("Worker error:", error);
    startWorker();
  }
}

startWorker().catch((error) => {
  console.error("Fatal worker error:", error);
  process.exit(1);
});
