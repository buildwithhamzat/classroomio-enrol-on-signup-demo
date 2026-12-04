import { timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

import { config } from "@config";

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (isCorrectPassword(passwordFrom(req.get("Authorization")))) {
    next();
    return;
  }

  res
    .set("WWW-Authenticate", 'Basic realm="Acme Solar team"')
    .status(401)
    .send("Team only");
};

function passwordFrom(header = ""): string {
  const [scheme, encoded = ""] = header.split(" ");

  if (scheme !== "Basic") {
    return "";
  }

  const credentials = Buffer.from(encoded, "base64").toString("utf8");

  return credentials.slice(credentials.indexOf(":") + 1);
}

function isCorrectPassword(password: string): boolean {
  const given = Buffer.from(password);
  const expected = Buffer.from(config.adminPassword);

  return given.length === expected.length && timingSafeEqual(given, expected);
}
