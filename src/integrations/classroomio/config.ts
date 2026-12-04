function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing ${name}. See "Connect ClassroomIO" in the README.`);
  }

  return value;
}

export const classroomioConfig = {
  apiUrl: process.env.CLASSROOMIO_API_URL ?? 'https://api.classroomio.com/public-api/v1',
  apiKey: required('CLASSROOMIO_API_KEY'),
  courseId: required('CLASSROOMIO_COURSE_ID'),
  webhookSecret: required('CLASSROOMIO_WEBHOOK_SECRET')
};
