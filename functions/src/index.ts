import { onRequest } from "firebase-functions/https";
import { createApp } from "./app/app.js";
import { logger } from "./shared/logger/logger.js";

const app = createApp();

logger.info("ToDoListSE API initialized");

export const api = onRequest(app);
