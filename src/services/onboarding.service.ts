import {
  classroomioClient,
  classroomioConfig,
  type CourseCompletedData,
  type CourseMemberAddedData,
  type EnrolmentResult,
  type WebhookEvent
} from '@integrations';
import type { Customer, EnrolmentStatus } from '@models';
import { customerRepository } from '@repositories';

export const onboardingService = {
  async enrol(customer: Customer): Promise<void> {
    try {
      const result = await classroomioClient.enrol(customer.email);

      await customerRepository.updateEnrolmentStatus(customer.email, toEnrolmentStatus(result));
      console.log(`ClassroomIO: ${customer.email} is ${result.status}`);
    } catch (error) {
      // Sign-up still succeeds. The team view shows a Retry button for this customer.
      console.error(`ClassroomIO: could not enrol ${customer.email}:`, error instanceof Error ? error.message : error);
    }
  },

  async retryEnrolment(customerId: string): Promise<void> {
    const customer = await customerRepository.findById(customerId);

    if (customer) await onboardingService.enrol(customer);
  },

  async handleWebhook(event: WebhookEvent): Promise<void> {
    if (event.data.courseId !== classroomioConfig.courseId) return;

    if (event.type === 'course.member.added') {
      await onMemberAdded(event.data as CourseMemberAddedData);
    }

    if (event.type === 'course.completed') {
      await onCourseCompleted(event.data as CourseCompletedData);
    }
  }
};

function toEnrolmentStatus(result: EnrolmentResult): EnrolmentStatus {
  const isEnrolled = result.status === 'enrolled' || result.status === 'already_enrolled';

  return isEnrolled ? 'enrolled' : 'invited';
}

async function onMemberAdded(data: CourseMemberAddedData): Promise<void> {
  const email = data.email ?? data.student?.email;

  if (email) await customerRepository.updateEnrolmentStatus(email, 'enrolled');
}

async function onCourseCompleted(data: CourseCompletedData): Promise<void> {
  const email = data.student?.email;

  if (email) await customerRepository.markOnboarded(email);
}
