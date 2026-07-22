import { Response } from "express";
//Helper functions for error message handling
export function sendError(res: Response, status: number, message: string) {
  return res.status(status).send({ ok: false, payload: message });
}

//Helper functions for success message handling
export function sendSuccess(res: Response, status: number, payload: unknown, token?: string) {
  return res.status(status).send({ ok: true, payload, token });
}