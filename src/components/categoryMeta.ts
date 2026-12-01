import {
  Building2,
  Coffee,
  DoorOpen,
  Dumbbell,
  FlaskConical,
  GraduationCap,
  Landmark,
  type LucideIcon,
} from 'lucide-react'
import type { Category } from '../data/campus'

interface CategoryMeta {
  label: string
  icon: LucideIcon
  gradient: string
  accent: string
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  entrance: {
    label: 'Entrance',
    icon: DoorOpen,
    gradient: 'linear-gradient(135deg, #9b1c1c 0%, #d14a30 55%, #e5a93a 100%)',
    accent: '#9b1c1c',
  },
  academic: {
    label: 'Academic',
    icon: GraduationCap,
    gradient: 'linear-gradient(135deg, #1f2937 0%, #475569 60%, #94a3b8 100%)',
    accent: '#334155',
  },
  services: {
    label: 'Services',
    icon: Building2,
    gradient: 'linear-gradient(135deg, #7c2d12 0%, #b45309 60%, #e5a93a 100%)',
    accent: '#92400e',
  },
  lounge: {
    label: 'Lounge',
    icon: Coffee,
    gradient: 'linear-gradient(135deg, #134e4a 0%, #0f766e 60%, #5eead4 100%)',
    accent: '#0f766e',
  },
  research: {
    label: 'Research',
    icon: FlaskConical,
    gradient: 'linear-gradient(135deg, #312e81 0%, #4f46e5 60%, #a5b4fc 100%)',
    accent: '#4338ca',
  },
  sports: {
    label: 'Sports',
    icon: Dumbbell,
    gradient: 'linear-gradient(135deg, #7f1d1d 0%, #be123c 60%, #fb7185 100%)',
    accent: '#be123c',
  },
  admin: {
    label: 'Administration',
    icon: Landmark,
    gradient: 'linear-gradient(135deg, #3f3f46 0%, #71717a 60%, #d4d4d8 100%)',
    accent: '#52525b',
  },
}
