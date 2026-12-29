import express, { Application, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import organizationRoutes from "./routes/organizationRoutes";
import contactRoutes from "./routes/contactRoutes";

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 8080;

// Middleware

app.use((req, res, next) => {
  const startedAt = performance.now();
  const { method, path } = req;

  res.once("finish", () => {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        service: "backend",
        method,
        path,
        status: res.statusCode,
        duration_ms: Math.round(performance.now() - startedAt),
      }),
    );
  });

  next();
});

app.use(cors());
app.use(express.json());

// Routes
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "OK", message: "Orion CRM API is running" });
});

app.use("/api/organizations", organizationRoutes);
app.use("/api/contacts", contactRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler
app.use((err: Error, _req: Request, res: Response) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

export const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

export default app;
