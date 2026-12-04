import { classroomioConfig } from './config';
import type { ApiResponse, EnrolmentResult } from './types';

export class ClassroomIOError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message);
  }
}

export const classroomioClient = {
  async enrol(email: string): Promise<EnrolmentResult> {
    const { apiUrl, apiKey, courseId } = classroomioConfig;

    const response = await fetch(`${apiUrl}/courses/${courseId}/enrollments`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email }),
      signal: AbortSignal.timeout(10_000)
    });

    const body = (await response.json().catch(() => null)) as ApiResponse<EnrolmentResult> | null;

    if (!body?.success) {
      throw new ClassroomIOError(body?.error ?? `ClassroomIO answered ${response.status}`, response.status, body?.code);
    }

    return body.data;
  }
};
