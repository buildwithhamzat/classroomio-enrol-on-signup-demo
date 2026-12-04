import express, { Router } from 'express';

import { isValidWebhookSignature, type WebhookEvent } from '@integrations';
import { onboardingService } from '@services';

export const webhookRoutes = Router();

webhookRoutes.post('/classroomio', express.raw({ type: 'application/json' }), async (req, res) => {
  const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';

  const isFromClassroomIO = isValidWebhookSignature({
    rawBody,
    timestamp: req.get('X-Cio-Timestamp'),
    signature: req.get('X-Cio-Signature-256')
  });

  if (!isFromClassroomIO) {
    res.status(401).send('Invalid signature');
    return;
  }

  const event = JSON.parse(rawBody) as WebhookEvent;
  console.log(`ClassroomIO webhook: ${event.type} (${event.id})`);

  await onboardingService.handleWebhook(event);

  res.sendStatus(200);
});
