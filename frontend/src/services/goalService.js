import { apiRequest } from './apiClient'

export async function fetchGoals() {
  return apiRequest('/goals')
}

export async function createGoal(goalData) {
  return apiRequest('/goals', {
    method: 'POST',
    body: JSON.stringify(goalData),
  })
}

export async function updateGoal(goalId, updates) {
  return apiRequest(`/goals/${goalId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function deleteGoal(goalId) {
  return apiRequest(`/goals/${goalId}`, { method: 'DELETE' })
}
