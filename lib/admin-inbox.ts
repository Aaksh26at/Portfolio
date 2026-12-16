import type { InboxMessage } from './admin-store'

export function visibleMessages(messages: InboxMessage[], filter: string, query: string) {
  const needle = query.trim().toLowerCase()
  return messages.filter(message => {
    if (filter === 'active' && message.status === 'archived') return false
    if (filter === 'new' && message.status !== 'new') return false
    if (filter === 'archived' && message.status !== 'archived') return false
    return [message.name, message.email, message.subject, message.message]
      .some(value => value.toLowerCase().includes(needle))
  })
}
