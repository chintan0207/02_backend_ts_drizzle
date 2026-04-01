import express from "express";
import type { Express } from "express";

export function createApplication(): Express {
  const app = express();

  //middleware

  //routes
  app.use("/", (req, res) => {
    return res.json({ message: "Hello server is healthy" });
  });

  return app;
}
