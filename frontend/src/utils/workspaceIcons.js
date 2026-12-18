import {
  Home,
  BookOpen,
  Briefcase,
  Dumbbell,
  Folder,
  Heart,
  Code,
  Sparkles,
  Music,
  Star,
} from 'lucide-react'

export const WORKSPACE_ICON_MAP = {
  Home,
  BookOpen,
  Briefcase,
  Dumbbell,
  Folder,
  Heart,
  Code,
  Sparkles,
  Music,
  Star,
}

export const WORKSPACE_ICON_NAMES = Object.keys(WORKSPACE_ICON_MAP)

export const WORKSPACE_COLORS = [
  '#1677EF',
  '#20C4E8',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
]

export function getWorkspaceIcon(name) {
  return WORKSPACE_ICON_MAP[name] || Folder
}
