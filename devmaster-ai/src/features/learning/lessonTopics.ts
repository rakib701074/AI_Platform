// Which Interview Mastery topic supplies the extra theory (advantages, interview answers, mistakes...) for a Learn lesson.
// lsn-internet is only loosely related (HTTP is covered by the REST APIs topic) and the UI says so.
export const LESSON_TOPIC: Record<string, { topicId: string; loose?: boolean }> = {
  'lsn-internet': { topicId: 'rest-api', loose: true },
  'lsn-laravel': { topicId: 'laravel' },
  'lsn-mysql': { topicId: 'mysql' },
}
