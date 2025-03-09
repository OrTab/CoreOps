import * as path from "path";
import * as fs from "fs";
import { spawn, ChildProcess } from "child_process";

const currentDir = process.cwd();
const workersDir = path.join(currentDir, "src", "workers");

const workerProcesses = new Map<string, ChildProcess>();

function startWorker(workerType: string, filePath: string) {
  console.log(`Starting worker: ${workerType}`);

  const _process = spawn("tsx", [filePath], {
    env: { ...process.env, WORKER_TYPE: workerType },
    stdio: ["ignore", "pipe", "pipe"],
  });

  _process.stdout.on("data", (data) => {
    const lines = data.toString().trim().split("\n");
    lines.forEach((line: string) => {
      if (line) console.log(`[${workerType}] ${line}`);
    });
  });

  _process.stderr.on("data", (data) => {
    const lines = data.toString().trim().split("\n");
    lines.forEach((line: string) => {
      if (line) console.error(`[${workerType}] ${line}`);
    });
  });

  _process.on("exit", (code) => {
    console.log(`Worker ${workerType} exited with code ${code}`);
    workerProcesses.delete(workerType);

    setTimeout(() => {
      if (!workerProcesses.has(workerType)) {
        startWorker(workerType, filePath);
      }
    }, 1000);
  });

  workerProcesses.set(workerType, _process);
}

async function startAllWorkers() {
  // Read worker files from workers directory
  const files = fs.readdirSync(workersDir);
  const workerFiles = files.filter((file) => file.endsWith("worker.ts"));

  if (workerFiles.length === 0) {
    console.log("No worker files found in directory");
    return;
  }

  for (const file of workerFiles) {
    const workerType = path.basename(file, ".worker.ts");
    const filePath = path.join(workersDir, file);
    startWorker(workerType, filePath);
  }

  console.log(`Started ${workerFiles.length} workers in separate processes`);
}

// Handle process termination
process.on("SIGINT", () => {
  console.log("Shutting down all workers...");

  for (const [_, process] of workerProcesses) {
    process.kill();
  }

  process.exit(0);
});

// Start all workers
console.log("Starting all workers in separate processes...");
startAllWorkers().catch((err) => {
  console.error("Failed to start workers:", err);
  process.exit(1);
});
