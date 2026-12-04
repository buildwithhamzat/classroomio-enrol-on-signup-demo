export type ApiResponse<T> = { success: true; data: T } | { success: false; error: string; code?: string };

export type EnrolmentResult = {
  status: 'enrolled' | 'already_enrolled' | 'invited' | 'already_invited';
  memberId: string | null;
  inviteId: string | null;
  inviteLink: string | null;
  email: string;
};

export type WebhookEvent = {
  id: string;
  type: string;
  createdAt: string;
  data: { courseId?: string } & Record<string, unknown>;
};

export type CourseMemberAddedData = {
  courseId: string;
  email: string | null;
  student: { email: string } | null;
};

export type CourseCompletedData = {
  courseId: string;
  student: { email: string } | null;
};
