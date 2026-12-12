import {
  Briefcase, Building2, CalendarDays, CheckCheck, Factory, Fingerprint, FolderKanban, Landmark, LayoutGrid,
  PencilRuler, Scissors, Settings, ShieldCheck, ShoppingBag, ShoppingCart, Users, Warehouse, Workflow, Wrench,
} from 'lucide-react-native';

/** Icon and colour of each ERP module (ids are the web's page registry ids). */
export const MODULE_LOOK: Record<string, { Icon: any; color: string }> = {
  self: { Icon: Fingerprint, color: '#0B67C9' },
  crm: { Icon: ShoppingCart, color: '#2563EB' },
  projects: { Icon: FolderKanban, color: '#7C3AED' },
  designer: { Icon: PencilRuler, color: '#DB2777' },
  nesting: { Icon: Scissors, color: '#0891B2' },
  purchase: { Icon: ShoppingBag, color: '#EA580C' },
  store: { Icon: Warehouse, color: '#0D9488' },
  production: { Icon: Factory, color: '#B45309' },
  accounting: { Icon: Landmark, color: '#15803D' },
  maintenance: { Icon: Wrench, color: '#4B5563' },
  hr: { Icon: Users, color: '#C026D3' },
  integration: { Icon: Workflow, color: '#4F46E5' },
  testing: { Icon: ShieldCheck, color: '#BE123C' },
  settings: { Icon: Settings, color: '#334155' },
};

export const lookOf = (id: string) => MODULE_LOOK[id] || { Icon: LayoutGrid, color: '#17407A' };

export { Briefcase, Building2, CalendarDays, CheckCheck };
