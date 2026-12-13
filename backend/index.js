const { startServer } = require("./server");

startServer().catch((error) => {
  if (error?.code === "EADDRINUSE") {
    console.error(
      `Server startup failed: port ${error.port || process.env.PORT || 5001} is already in use.`,
    );
  } else {
    console.error(
      "Server startup failed:",
      error?.message || error?.name || "Unknown error",
    );
  }
  process.exit(1);
});
