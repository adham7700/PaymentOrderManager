import { createServer } from "http";
import { Server } from "socket.io";
import File from "./models/files.model.js";
import { connectDB, createApp, getCorsOrigin } from "./app.js";

await connectDB();

try {
  const changeStream = File.watch();
  changeStream.on("change", (change) => {
    console.log("DB changed:", change);
  });
  changeStream.on("error", (err) => {
    console.warn("MongoDB change stream disabled/unavailable:", err.message);
  });
} catch (err) {
  console.warn("MongoDB change stream not started:", err.message);
}

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: getCorsOrigin() },
});
const app = createApp(io);
httpServer.on("request", app);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Listening on port: ${PORT}`);
});
