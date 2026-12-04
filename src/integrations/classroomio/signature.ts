import { createHmac, timingSafeEqual } from 'node:crypto';

import { classroomioConfig } from './config';

const MAX_AGE_SECONDS = 5 * 60;

type SignedRequest = {
  rawBody: string;
  timestamp: string | undefined;
  signature: string | undefined;
};

export function isValidWebhookSignature({ rawBody, timestamp, signature }: SignedRequest): boolean {
  if (!timestamp || !signature) return false;
  if (isTooOld(timestamp)) return false;

  const expected = sign(`${timestamp}.${rawBody}`);

  return isSameText(signature, expected);
}

function isTooOld(timestamp: string): boolean {
  const ageInSeconds = Math.abs(Date.now() / 1000 - Number(timestamp));

  return !Number.isFinite(ageInSeconds) || ageInSeconds > MAX_AGE_SECONDS;
}

function sign(payload: string): string {
  const hash = createHmac('sha256', classroomioConfig.webhookSecret).update(payload).digest('hex');

  return `sha256=${hash}`;
}

function isSameText(a: string, b: string): boolean {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return first.length === second.length && timingSafeEqual(first, second);
}
