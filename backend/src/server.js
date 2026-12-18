import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

const PORT = env.PORT;

let server;
let shuttingDown = false;

async function shutdown(signal, exitCode = 0) {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(`\n${signal}: Shutting down DevTrack`);

  const timeout = setTimeout(() => {
    console.error("Shutdown timed out");
    process.exit(1);
  }, 10000);

  timeout.unref();

  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await disconnectDB();

    clearTimeout(timeout);

    console.log("Server and database disconnected");

    process.exitCode = exitCode;
  } catch {
    console.error("Graceful shutdown failed");
    process.exitCode = 1;
  }
}

async function startServer() {
  try {
    await connectDB();

    if (shuttingDown) {
      await disconnectDB();
      return;
    }

    // Initialize Express after MongoDB connects
    const app = createApp();

    server = app.listen(PORT, () => {
      console.log("================================");
      console.log("DevTrack Backend Server");
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Server: http://localhost:${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/v1/health`);
      console.log("Session middleware initialized");
      console.log("================================");
    });

    server.on("error", (error) => {
      console.error(`HTTP server error: ${error.code || "UNKNOWN"}`);
      void shutdown("Server error", 1);
    });
  } catch (error) {
    console.error(
      "Startup failed. Check database and session configuration."
    );

    console.error("Error type:", error.name);

    await disconnectDB().catch(() => {});

    process.exitCode = 1;
  }
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

startServer();