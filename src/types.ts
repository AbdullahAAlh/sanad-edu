export interface StudentFollowUp {
  id: string;
  name: string;
  avatar: string;
  category: string; // e.g., صعوبات تعلم, طيف توحد, تخاطب
  reason: string;
  urgentLevel: 'high' | 'medium' | 'low';
  lastActivity: string;
  iepGoalProgress: number; // 0-100%
}

export interface UpcomingClass {
  id: string;
  title: string;
  groupName: string;
  time: string;
  room: string;
  studentsCount: number;
  type: string; // e.g., جلسة فردية, ورشة جماعية, تقييم مهارات
  status: 'upcoming' | 'in-progress' | 'completed';
}

export interface LearningGap {
  id: string;
  title: string;
  affectedStudentsCount: number;
  percentage: number;
  category: string;
  recommendedAction: string;
  severity: 'critical' | 'moderate' | 'mild';
}

export interface ClassProgress {
  id: string;
  className: string;
  totalStudents: number;
  avgCompletionRate: number; // percentage
  statusBadge: string;
  category: string;
  accentColor: string;
}
