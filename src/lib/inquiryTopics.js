// Contact-form inquiry topics. `id` is what pages put in /contact?topic=…;
// `label` is shown in the dropdown and sent as the email subject.
export const INQUIRY_TOPICS = [
  { id: 'general', label: 'General Information Request' },
  { id: 'curious-minds', label: 'Curious Minds' },
  { id: 'project-28', label: 'Project 28' },
  { id: 'cecs', label: 'CECS' },
]

export const DEFAULT_TOPIC = INQUIRY_TOPICS[0]

export function findTopic(id) {
  return INQUIRY_TOPICS.find((topic) => topic.id === id) || DEFAULT_TOPIC
}
