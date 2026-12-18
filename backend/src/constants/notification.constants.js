export const NOTIFICATION_CATEGORIES = [
  'tasks',
  'calendar',
  'focus',
  'garden',
  'teams',
  'security',
]

export const NOTIFICATION_PRIORITIES = ['normal', 'high']

export const NOTIFICATION_TYPES = [
  'task_deadline_24h',
  'task_deadline_1h',
  'task_overdue',
  'calendar_event_upcoming',
  'focus_completed',
  'coffee_earned',
  'achievement_unlocked',
  'team_invitation_received',
  'team_invitation_accepted',
  'team_task_assigned',
  'team_task_deadline',
  'team_task_completed',
  'team_member_removed',
  'security_password_changed',
  'security_password_reset',
]

export const DEFAULT_NOTIFICATION_PREFERENCES = {
  taskReminders: true,
  overdueReminders: true,
  calendarReminders: true,
  focusNotifications: true,
  coffeeNotifications: true,
  achievementNotifications: true,
  teamInvitations: true,
  teamTaskUpdates: true,
  teamActivityNotifications: true,
}

export const PREFERENCE_KEY_BY_TYPE = {
  task_deadline_24h: 'taskReminders',
  task_deadline_1h: 'taskReminders',
  task_overdue: 'overdueReminders',
  calendar_event_upcoming: 'calendarReminders',
  focus_completed: 'focusNotifications',
  coffee_earned: 'coffeeNotifications',
  achievement_unlocked: 'achievementNotifications',
  team_invitation_received: 'teamInvitations',
  team_invitation_accepted: 'teamActivityNotifications',
  team_task_assigned: 'teamTaskUpdates',
  team_task_deadline: 'teamTaskUpdates',
  team_task_completed: 'teamTaskUpdates',
  team_member_removed: 'teamActivityNotifications',
  // Security alerts cannot be disabled via preferences
  security_password_changed: null,
  security_password_reset: null,
}
