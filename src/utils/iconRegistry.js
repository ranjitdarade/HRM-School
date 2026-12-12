import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  GraduationCap,
  HeartHandshake,
  Layers,
  Lightbulb,
  MessageSquareText,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

export const ICON_OPTIONS = [
  { name: 'Building2', label: 'Organization / HR', component: Building2 },
  { name: 'Eye', label: 'Eye / Practical Insight', component: Eye },
  { name: 'Compass', label: 'Compass / Career Path', component: Compass },
  { name: 'Users', label: 'People / Team', component: Users },
  { name: 'BriefcaseBusiness', label: 'Workplace / Career', component: BriefcaseBusiness },
  { name: 'GraduationCap', label: 'Education / Student', component: GraduationCap },
  { name: 'BookOpen', label: 'Course / Learning', component: BookOpen },
  { name: 'CheckCircle2', label: 'Check / Verified', component: CheckCircle2 },
  { name: 'TrendingUp', label: 'Growth / Progress', component: TrendingUp },
  { name: 'Award', label: 'Achievement', component: Award },
  { name: 'Sparkles', label: 'Highlight / Sparkles', component: Sparkles },
  { name: 'Rocket', label: 'Launch / Journey', component: Rocket },
  { name: 'Lightbulb', label: 'Ideas / Skills', component: Lightbulb },
  { name: 'MessageSquareText', label: 'Communication / Interviews', component: MessageSquareText },
  { name: 'Layers', label: 'HR Operations', component: Layers },
  { name: 'HeartHandshake', label: 'NGO / Community', component: HeartHandshake },
];

export function getIconComponent(name, fallback = Building2) {
  const match = ICON_OPTIONS.find((item) => item.name === name);
  return match ? match.component : fallback;
}
