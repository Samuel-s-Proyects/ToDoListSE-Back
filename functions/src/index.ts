import {onRequest} from "firebase-functions/https";
import express from 'express';

const app = express();

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'ToDoListSE API' });
});

export const api = onRequest(app);