"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Image from 'next/image';
import {
  Plus, Menu, MoreVertical, Mic, Send,
  Settings, User, X, Search, Sun, Moon, Monitor,
  Palette, Info, LogOut, ChevronRight, ChevronLeft,
  FileText, Trash2, Pin, Archive,
  CheckSquare, SquarePen, Check, Square,
  CheckCircle2, ListChecks, LayoutDashboard,
  FolderKanban, MessageSquare, ClipboardList, Kanban,
  FileCode, BarChart3, Plug, Users, ChevronDown,
  Calendar, Clock, AlertCircle, TrendingUp, Target,
  Layers, GitBranch, Database, Code2, Zap,
  Eye, Download, Upload, RefreshCw, Play,
  CircleDot, Timer, Flag, BookOpen, FileJson,
  Sparkles, Brain, ArrowRight,
  Copy, ThumbsUp, ThumbsDown, RotateCcw, Paperclip,
  Shield, Bell, Mail, Columns, List,
  PanelLeft, Rocket, Trophy, Loader2,
  Edit, AlertTriangle, CalendarDays, Activity, PlusCircle, Save,
  CheckCheck, Filter, ArrowUpRight, Hash, Cpu, Sliders, HardDrive,
  Pencil, Map as MapIcon, FlaskConical, Calculator, BookOpenCheck,
  ShieldCheck, Smartphone, Workflow, UserPlus, KeyRound, History,
  ExternalLink, MoreHorizontal,
} from 'lucide-react';

// =========================================================
// THEME
// =========================================================
const THEMES = {
  light: {
    bgMain: '#ffffff', bgPanel: '#f9fafb', bgCard: '#ffffff', bgInput: '#f9fafb',
    bgElevated: '#ffffff', bgHover: '#f3f4f6', bgActive: '#e5e7eb',
    textMain: '#111827', textSecondary: '#374151', textMuted: '#6b7280', textDim: '#9ca3af',
    borderMain: '#e5e7eb', borderLight: '#f3f4f6',
    accentBlue: '#3b82f6', dangerRed: '#ef4444', successGreen: '#22c55e', warningYellow: '#eab308',
  },
  dark: {
    bgMain: '#0a0a0a', bgPanel: '#141414', bgCard: '#1a1a1a', bgInput: '#0f0f0f',
    bgElevated: '#1f1f1f', bgHover: '#2a2a2a', bgActive: '#333333',
    textMain: '#f9fafb', textSecondary: '#e5e7eb', textMuted: '#9ca3af', textDim: '#6b7280',
    borderMain: '#1f2937', borderLight: '#111827',
    accentBlue: '#3b82f6', dangerRed: '#ef4444', successGreen: '#22c55e', warningYellow: '#eab308',
  },
};

const ACCENT_COLORS: Record<string, string> = {
  Grey: '#9CA3AF', Red: '#EF4444', Orange: '#F97316', Yellow: '#EAB308',
  Green: '#22C55E', Cyan: '#06B6D4', Blue: '#3B82F6', Purple: '#A855F7',
  Pink: '#EC4899', Teal: '#14B8A6',
};

// Use explicit locale/time zone so SSR and the browser render identical date text.
const formatDisplayDate = (value: string | Date, locale = 'en-GB'): string => {
  const raw = value instanceof Date ? value.toISOString() : value;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T00:00:00.000Z`)
    : new Date(raw);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(date);
};

const formatDashboardDate = (): string => new Intl.DateTimeFormat('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata',
}).format(new Date());

// =========================================================
// TYPES
// =========================================================
interface Project { id: string; name: string; description: string; status: 'planning' | 'active' | 'completed' | 'on_hold'; progress: number; createdAt: string; updatedAt: string; color: string; techStack: string[]; members: number; }
interface Chat { id: string; projectId?: string; title: string; createdAt: string; updatedAt: string; archived: boolean; pinned: boolean; messageCount: number; }
interface MessageAttachment { name: string; type: string; size: number; }
interface Message { id: string; chatId: string; role: 'user' | 'assistant'; content: string; createdAt: string; attachments?: MessageAttachment[]; feedback?: 'up' | 'down' | null; agent?: AgentId; }
interface Requirement { id: string; projectId: string; title: string; description: string; type: 'functional' | 'non-functional'; priority: 'high' | 'medium' | 'low'; status: 'draft' | 'review' | 'approved' | 'implemented'; createdAt: string; }
interface UserStory { id: string; projectId: string; requirementId?: string; title: string; asA: string; iWant: string; soThat: string; acceptanceCriteria: string[]; storyPoints: number; priority: 'high' | 'medium' | 'low'; status: 'backlog' | 'todo' | 'in_progress' | 'review' | 'done'; assignee?: string; sprintId?: string; }
interface Sprint { id: string; projectId: string; name: string; goal: string; startDate: string; endDate: string; status: 'planning' | 'active' | 'completed'; storyIds: string[]; }
interface Toast { id: string; type: 'success' | 'error' | 'info'; message: string; }
interface AppNotification { id: string; title: string; message: string; type: 'info' | 'warning' | 'danger' | 'success'; read: boolean; createdAt: string; }
interface GeneratedDoc { id: string; type: string; title: string; content: string; createdAt: string; }
type AgentId = 'pm' | 'ba' | 'arch' | 'sm' | 'qa';
type IntegrationName = 'GitHub' | 'Slack' | 'Jira' | 'Figma';
type DocumentKind = 'PRD' | 'BRD' | 'SRS' | 'UAT' | 'REL' | 'EST';
interface ParsedStory { id: string; title: string; points: number; acceptance: string[]; }
interface Integration { name: IntegrationName; desc: string; icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>; color: string; }

type RoadmapStatus = 'planned' | 'on_track' | 'at_risk' | 'delayed' | 'completed';
interface RoadmapInitiative {
  id: string;
  projectId: string;
  title: string;
  description: string;
  owner: string;
  priority: 'high' | 'medium' | 'low';
  status: RoadmapStatus;
  startDate: string;
  endDate: string;
  progress: number;
  release: string;
  milestones: string[];
  dependency: string;
}

interface ProjectRisk {
  id: string; projectId: string; title: string; description: string; owner: string;
  probability: 'low' | 'medium' | 'high'; impact: 'low' | 'medium' | 'high';
  status: 'open' | 'mitigating' | 'resolved'; mitigation: string;
}
interface ProjectDecision {
  id: string; projectId: string; title: string; decision: string; owner: string; createdAt: string;
}


// =========================================================
// LOGO / SPINNER
// =========================================================
const AppLogo = () => <Image src="/logo1.png" alt="Smart PM" width={40} height={40} priority className="object-contain" />;
const Spinner = ({ color, size = 20 }: { color: string; size?: number }) => (
  <div className="border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: color, borderTopColor: 'transparent', width: size, height: size }} />
);

// =========================================================
// MARKDOWN RENDERER
// =========================================================
const MarkdownRenderer = ({ content, theme }: { content: string; theme: any }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0; let codeBuffer: string[] = []; let inCode = false;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (!inCode) { inCode = true; codeBuffer = []; }
      else {
        blocks.push(<pre key={`c-${i}`} className="rounded-lg p-3 my-2 overflow-x-auto text-xs" style={{ backgroundColor: theme.bgInput, border: `1px solid ${theme.borderMain}` }}><code>{codeBuffer.join('\n')}</code></pre>);
        inCode = false; codeBuffer = [];
      }
      i++; continue;
    }
    if (inCode) { codeBuffer.push(line); i++; continue; }
    if (line.startsWith('# ')) blocks.push(<h1 key={i} className="text-xl font-bold mt-4 mb-2">{line.slice(2)}</h1>);
    else if (line.startsWith('## ')) blocks.push(<h2 key={i} className="text-lg font-bold mt-3 mb-2">{line.slice(3)}</h2>);
    else if (line.startsWith('### ')) blocks.push(<h3 key={i} className="text-base font-bold mt-2 mb-1">{line.slice(4)}</h3>);
    else if (line.startsWith('- [ ] ')) blocks.push(<div key={i} className="flex items-start gap-2 ml-2 my-0.5"><Square size={13} className="mt-1 flex-shrink-0" style={{ color: theme.textMuted }} /><span className="text-sm">{line.slice(6)}</span></div>);
    else if (line.startsWith('- [x] ') || line.startsWith('- [X] ')) blocks.push(<div key={i} className="flex items-start gap-2 ml-2 my-0.5"><CheckSquare size={13} className="mt-1 flex-shrink-0" style={{ color: theme.successGreen }} /><span className="text-sm line-through opacity-60">{line.slice(6)}</span></div>);
    else if (line.startsWith('- ') || line.startsWith('* ')) blocks.push(<li key={i} className="text-sm ml-5 list-disc my-0.5">{line.slice(2)}</li>);
    else if (/^\d+\.\s/.test(line)) blocks.push(<li key={i} className="text-sm ml-5 list-decimal my-0.5">{line.replace(/^\d+\.\s/, '')}</li>);
    else if (line.startsWith('**') && line.endsWith('**') && line.length > 4) blocks.push(<p key={i} className="text-sm font-semibold mt-2">{line.slice(2, -2)}</p>);
    else if (!line.trim()) blocks.push(<div key={i} className="h-1.5" />);
    else {
      const html = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/`(.+?)`/g, `<code style="padding:1px 4px;border-radius:4px;background:${theme.bgInput}">$1</code>`);
      blocks.push(<p key={i} className="text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />);
    }
    i++;
  }
  return <div className="space-y-0.5">{blocks}</div>;
};

// =========================================================
// PARSERS
// =========================================================
function parseStoriesFromMarkdown(markdown: string): ParsedStory[] {
  const stories: ParsedStory[] = [];
  const blocks = markdown.split(/\n(?=###\s)/);
  for (const block of blocks) {
    const head = block.match(/^###\s+(?:[A-Z]+-)?(\d+):\s*(.+)/m);
    if (!head) continue;
    const acs = Array.from(block.matchAll(/^[-*]\s*(?:\[.\]\s*)?(AC\d*[:\s].+|.+)$/gim)).map(m => m[1].trim()).filter(s => s.length > 2);
    const pts = block.match(/(?:Points|Story Points|Estimate)\s*[:\-]\s*(\d+)/i);
    stories.push({ id: `US-${head[1]}`, title: head[2].trim(), points: pts ? parseInt(pts[1], 10) : 3, acceptance: acs });
  }
  return stories;
}

function parseRequirementsFromMarkdown(markdown: string) {
  const reqs: { title: string; description: string; type: 'functional' | 'non-functional' }[] = [];
  const lines = markdown.split('\n');
  let inNonFunctional = false;
  for (const line of lines) {
    if (/non[- ]?functional/i.test(line) && line.startsWith('#')) { inNonFunctional = true; continue; }
    if (line.startsWith('#') && !/non[- ]?functional/i.test(line)) inNonFunctional = false;
    const m = line.match(/^(?:[-*]|\d+\.)\s+(.+)$/);
    if (m && m[1].length > 12) reqs.push({ title: m[1].slice(0, 60), description: m[1], type: inNonFunctional ? 'non-functional' : 'functional' });
  }
  return reqs.slice(0, 15);
}

// =========================================================
// INITIAL DATA
// =========================================================
const INITIAL_PROJECTS: Project[] = [
  { id: 'proj-1', name: 'Smart E-Commerce Platform', description: 'AI-powered online shopping with personalized recommendations', status: 'active', progress: 72, createdAt: '2024-01-15', updatedAt: '2024-03-20', color: '#3b82f6', techStack: ['React', 'Node.js', 'PostgreSQL', 'Redis'], members: 5 },
  { id: 'proj-2', name: 'Hospital Management System', description: 'Comprehensive healthcare management with appointment scheduling', status: 'active', progress: 45, createdAt: '2024-02-01', updatedAt: '2024-03-18', color: '#22c55e', techStack: ['Vue.js', 'Django', 'MySQL'], members: 4 },
  { id: 'proj-3', name: 'AI Learning Platform', description: 'Adaptive learning with personalized learning paths', status: 'planning', progress: 31, createdAt: '2024-02-20', updatedAt: '2024-03-15', color: '#a855f7', techStack: ['Next.js', 'Python', 'TensorFlow'], members: 3 },
  { id: 'proj-4', name: 'Attendance Tracking', description: 'Facial recognition based attendance management', status: 'completed', progress: 100, createdAt: '2023-11-01', updatedAt: '2024-01-30', color: '#f97316', techStack: ['Flutter', 'Firebase', 'OpenCV'], members: 2 },
];

const INITIAL_CHATS: Chat[] = [
  { id: 'chat-1', projectId: 'proj-1', title: 'React Hooks question', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), archived: false, pinned: true, messageCount: 12 },
  { id: 'chat-2', projectId: 'proj-1', title: 'Tailwind CSS help', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), archived: false, pinned: false, messageCount: 8 },
  { id: 'chat-3', projectId: 'proj-1', title: 'Next.js routing setup', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date(Date.now() - 86400000).toISOString(), archived: false, pinned: false, messageCount: 5 },
];

const INITIAL_REQUIREMENTS: Requirement[] = [
  { id: 'req-1', projectId: 'proj-1', title: 'User Authentication', description: 'Users should be able to register, login, and manage accounts', type: 'functional', priority: 'high', status: 'approved', createdAt: '2024-03-01' },
  { id: 'req-2', projectId: 'proj-1', title: 'Product Search', description: 'Users should search products with filters', type: 'functional', priority: 'high', status: 'implemented', createdAt: '2024-03-02' },
  { id: 'req-3', projectId: 'proj-1', title: 'Payment Processing', description: 'Secure payment gateway integration', type: 'functional', priority: 'high', status: 'review', createdAt: '2024-03-03' },
  { id: 'req-4', projectId: 'proj-1', title: 'Performance', description: 'Page load time under 2 seconds', type: 'non-functional', priority: 'medium', status: 'approved', createdAt: '2024-03-04' },
];

const INITIAL_USER_STORIES: UserStory[] = [
  { id: 'us-1', projectId: 'proj-1', requirementId: 'req-1', title: 'User Registration', asA: 'new user', iWant: 'to create an account', soThat: 'I can access the platform', acceptanceCriteria: ['Email validation', 'Password strength check', 'OTP verification'], storyPoints: 5, priority: 'high', status: 'done', assignee: 'John D.' },
  { id: 'us-2', projectId: 'proj-1', requirementId: 'req-1', title: 'User Login', asA: 'registered user', iWant: 'to log into my account', soThat: 'I can access my dashboard', acceptanceCriteria: ['Email/password validation', 'Remember me', 'Forgot password'], storyPoints: 3, priority: 'high', status: 'in_progress', assignee: 'Jane S.' },
  { id: 'us-3', projectId: 'proj-1', requirementId: 'req-2', title: 'Product Search', asA: 'shopper', iWant: 'to search products', soThat: 'I can find what I need', acceptanceCriteria: ['Search bar', 'Filters', 'Sort'], storyPoints: 8, priority: 'high', status: 'review', assignee: 'Mike R.' },
  { id: 'us-4', projectId: 'proj-1', requirementId: 'req-3', title: 'Checkout Process', asA: 'shopper', iWant: 'to complete purchase', soThat: 'I can buy products', acceptanceCriteria: ['Cart summary', 'Payment options', 'Order confirmation'], storyPoints: 13, priority: 'high', status: 'todo', assignee: 'Sarah L.' },
  { id: 'us-5', projectId: 'proj-1', title: 'User Profile', asA: 'user', iWant: 'to manage my profile', soThat: 'I can update my info', acceptanceCriteria: ['Edit profile', 'Upload avatar', 'Change password'], storyPoints: 5, priority: 'medium', status: 'backlog' },
];

const INITIAL_ROADMAP_ITEMS: RoadmapInitiative[] = [
  { id: 'roadmap-1', projectId: 'proj-1', title: 'Billing & Payments', description: 'Complete checkout, payment gateway and billing workflows.', owner: 'Product team', priority: 'high', status: 'on_track', startDate: '2026-12-01', endDate: '2027-02-28', progress: 60, release: 'Release 1.1', milestones: ['Payment gateway integration', 'Security review', 'Checkout rollout'], dependency: 'Payment Processing requirement' },
  { id: 'roadmap-2', projectId: 'proj-1', title: 'AI Assistant v2', description: 'Improve assistant workflows and project-aware responses.', owner: 'AI team', priority: 'high', status: 'at_risk', startDate: '2027-01-01', endDate: '2027-04-30', progress: 40, release: 'Release 1.2', milestones: ['Prompt evaluation', 'Context retrieval', 'Beta release'], dependency: 'Billing & Payments' },
  { id: 'roadmap-3', projectId: 'proj-1', title: 'Team Workspaces', description: 'Introduce collaborative project spaces and permissions.', owner: 'Platform team', priority: 'medium', status: 'planned', startDate: '2027-03-01', endDate: '2027-05-31', progress: 0, release: 'Release 1.3', milestones: ['Workspace model', 'Role permissions', 'Team preview'], dependency: 'User Authentication' },
  { id: 'roadmap-4', projectId: 'proj-1', title: 'Analytics Overhaul', description: 'Add product usage insights and delivery analytics.', owner: 'Data team', priority: 'low', status: 'planned', startDate: '2027-04-01', endDate: '2027-09-30', progress: 0, release: 'Release 2.0', milestones: ['Event tracking', 'Analytics dashboard', 'Reporting export'], dependency: 'Team Workspaces' },
];

const INITIAL_SPRINTS: Sprint[] = [
  { id: 'sprint-1', projectId: 'proj-1', name: 'Sprint 1 - Foundation', goal: 'Setup auth and product listing', startDate: '2024-03-01', endDate: '2024-03-14', status: 'completed', storyIds: ['us-1'] },
  { id: 'sprint-2', projectId: 'proj-1', name: 'Sprint 2 - Core Features', goal: 'Implement search and checkout flow', startDate: '2024-03-15', endDate: '2024-03-28', status: 'active', storyIds: ['us-2', 'us-3', 'us-4'] },
];

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  { id: 'n-1', title: 'Sprint deadline approaching', message: 'Sprint 2 ends in 2 days. 3 stories still in progress.', type: 'warning', read: false, createdAt: new Date().toISOString() },
  { id: 'n-2', title: 'High-priority requirement pending review', message: 'Payment Processing needs approval.', type: 'danger', read: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
];

const NAV_ITEMS = [
  { id: 'dashboard',    label: 'Dashboard',         icon: LayoutDashboard },
  { id: 'projects',     label: 'Projects',          icon: FolderKanban },
  { id: 'workspace',    label: 'Project Workspace', icon: Layers },
  { id: 'assistant',    label: 'AI Assistant',      icon: MessageSquare },
  { id: 'estimator',    label: 'AI Estimator',      icon: Calculator },
  { id: 'traceability', label: 'Traceability',      icon: GitBranch },
  { id: 'simulator',    label: 'What-If Lab',       icon: FlaskConical },
  { id: 'knowledge',    label: 'Knowledge Base',    icon: BookOpenCheck },
  { id: 'team',         label: 'Team',              icon: Users },
  { id: 'integrations', label: 'Integrations',      icon: Plug },
];

const WORKSPACE_TABS = [
  { id: 'overview',     label: 'Overview',          icon: LayoutDashboard },
  { id: 'planning',     label: 'Planning',          icon: CalendarDays },
  { id: 'requirements', label: 'Requirements',      icon: ClipboardList },
  { id: 'backlog',      label: 'Backlog',           icon: ListChecks },
  { id: 'sprints',      label: 'Sprint Board',      icon: Kanban },
  { id: 'roadmap',      label: 'Roadmap',           icon: MapIcon },
  { id: 'risks',        label: 'Risks & Decisions', icon: ShieldCheck },
  { id: 'team',         label: 'Team',              icon: Users },
  { id: 'architecture', label: 'Architecture',      icon: Layers },
  { id: 'documents',    label: 'Documents',         icon: FileText },
  { id: 'analytics',    label: 'Analytics',         icon: BarChart3 },
  { id: 'intelligence', label: 'AI Intelligence',   icon: Brain },
];

const AI_AGENTS = [
  { id: 'pm' as const,   label: 'Product Manager',    icon: Sparkles,      color: '#6366f1' },
  { id: 'ba' as const,   label: 'Business Analyst',   icon: ClipboardList, color: '#10b981' },
  { id: 'arch' as const, label: 'Software Architect', icon: Layers,        color: '#0ea5e9' },
  { id: 'sm' as const,   label: 'Scrum Master',       icon: Kanban,        color: '#f59e0b' },
  { id: 'qa' as const,   label: 'QA Engineer',        icon: CheckCheck,    color: '#ef4444' },
];

const INTEGRATION_CATALOG: Integration[] = [
  { name: 'GitHub', desc: 'Sync commits, PRs and issues',    icon: GitBranch, color: '#24292f' },
  { name: 'Slack',  desc: 'Send notifications to channels', icon: MessageSquare, color: '#4A154B' },
  { name: 'Jira',   desc: 'Two-way issue sync',             icon: Kanban,    color: '#0052CC' },
  { name: 'Figma',  desc: 'Link designs to stories',        icon: Palette,   color: '#F24E1E' },
];

// =========================================================
// MAIN COMPONENT
// =========================================================
export default function SmartProductManager() {
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const [dashboardScope, setDashboardScope] = useState<'all' | 'active'>('all');
  const [dismissedInsights, setDismissedInsights] = useState<string[]>([]);
  const [workspaceTab, setWorkspaceTab] = useState('overview');
  const [workspaceOverviewWidgets, setWorkspaceOverviewWidgets] = useState({ health: true, advisor: true, workload: true, milestones: true, activity: true, techStack: true });
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [dashboardWidgets, setDashboardWidgets] = useState({ focus: true, recentProjects: true, onboarding: true });
  const [isDashboardCustomizeOpen, setIsDashboardCustomizeOpen] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeSettingsTab, setActiveSettingsTab] = useState('account');
  const [appearance, setAppearance] = useState('Light');
  const [accentColor, setAccentColor] = useState('Blue');
  const [savedFontSizeScale, setSavedFontSizeScale] = useState(50);
  const [followSystem, setFollowSystem] = useState(true);

  const [profileName, setProfileName] = useState('Asim Saifee');
  const [profileRole, setProfileRole] = useState('Product Manager');
  const [profileEmail, setProfileEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const [aiProvider, setAiProvider] = useState('OpenAI');
  const [apiKey, setApiKey] = useState('');
  const [aiTemperature, setAiTemperature] = useState(70);
  const [aiResponseStyle, setAiResponseStyle] = useState('Technical');
  const [sprintDuration, setSprintDuration] = useState('2 weeks');
  const [estimationScale, setEstimationScale] = useState('Fibonacci');
  const [notifyToast, setNotifyToast] = useState(true);
  const [notifySound, setNotifySound] = useState(false);
  const [notifyDeadline, setNotifyDeadline] = useState(true);

  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isNewRequirementModalOpen, setIsNewRequirementModalOpen] = useState(false);
  const [isNewSprintModalOpen, setIsNewSprintModalOpen] = useState(false);
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProjectSwitcherOpen, setIsProjectSwitcherOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<GeneratedDoc | null>(null);
  const [editingRequirement, setEditingRequirement] = useState<Requirement | null>(null);
  const [editingStory, setEditingStory] = useState<UserStory | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  const [isChatSidebarOpen, setIsChatSidebarOpen] = useState(true);
  const [isMobileChatListOpen, setIsMobileChatListOpen] = useState(false);
  const [activeAgent, setActiveAgent] = useState<AgentId>('pm');

  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [messagesByChat, setMessagesByChat] = useState<Record<string, Message[]>>({});
  const [requirements, setRequirements] = useState<Requirement[]>(INITIAL_REQUIREMENTS);
  const [userStories, setUserStories] = useState<UserStory[]>(INITIAL_USER_STORIES);
  const [sprints, setSprints] = useState<Sprint[]>(INITIAL_SPRINTS);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapInitiative[]>(INITIAL_ROADMAP_ITEMS);
  const [projectRisks, setProjectRisks] = useState<ProjectRisk[]>([
    { id: 'risk-1', projectId: 'proj-1', title: 'Payment gateway integration delay', description: 'External integration work may affect the checkout release.', owner: 'Sarah L.', probability: 'medium', impact: 'high', status: 'mitigating', mitigation: 'Confirm sandbox access and complete an integration spike.' },
  ]);
  const [projectDecisions, setProjectDecisions] = useState<ProjectDecision[]>([
    { id: 'decision-1', projectId: 'proj-1', title: 'Use a modular payment adapter', decision: 'Keep payment providers behind a common adapter interface to reduce provider lock-in.', owner: 'Product team', createdAt: '2026-12-01' },
  ]);
  const [riskForm, setRiskForm] = useState({ title: '', description: '', owner: '', probability: 'medium' as ProjectRisk['probability'], impact: 'medium' as ProjectRisk['impact'], mitigation: '' });
  const [decisionForm, setDecisionForm] = useState({ title: '', decision: '', owner: '' });
  const [roadmapView, setRoadmapView] = useState<'monthly' | 'quarterly' | 'yearly'>('quarterly');
  const [roadmapOffset, setRoadmapOffset] = useState(0);
  const [roadmapStatusFilter, setRoadmapStatusFilter] = useState<'all' | RoadmapStatus>('all');
  const [isRoadmapModalOpen, setIsRoadmapModalOpen] = useState(false);
  const [editingRoadmapItem, setEditingRoadmapItem] = useState<RoadmapInitiative | null>(null);
  const [roadmapForm, setRoadmapForm] = useState({ title: '', description: '', owner: '', priority: 'medium' as RoadmapInitiative['priority'], status: 'planned' as RoadmapStatus, startDate: '2026-12-01', endDate: '2027-01-31', progress: '0', release: '', milestones: '', dependency: '' });
  const [documents, setDocuments] = useState<GeneratedDoc[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj-1');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const [newProjectForm, setNewProjectForm] = useState({ name: '', description: '', techStack: '' });
  const [newRequirementForm, setNewRequirementForm] = useState({ title: '', description: '', type: 'functional' as 'functional' | 'non-functional', priority: 'high' as 'high' | 'medium' | 'low' });
  const [newSprintForm, setNewSprintForm] = useState({ name: '', goal: '', startDate: '', endDate: '', storyIds: [] as string[] });
  const [storyForm, setStoryForm] = useState<UserStory>({ id: '', projectId: '', title: '', asA: '', iWant: '', soThat: '', acceptanceCriteria: [], storyPoints: 3, priority: 'medium', status: 'backlog' });

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pinnedChatIds, setPinnedChatIds] = useState<string[]>(['chat-1']);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedChatIds, setSelectedChatIds] = useState<string[]>([]);
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [renamingChat, setRenamingChat] = useState<{ id: string; title: string } | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<'active' | 'archived'>('active');
  const [selectedKanbanTab, setSelectedKanbanTab] = useState<'kanban' | 'list'>('kanban');
  const [backlogSection, setBacklogSection] = useState<'overview' | 'items' | 'prioritization' | 'dependencies' | 'refinement'>('overview');
  const [backlogSearch, setBacklogSearch] = useState('');
  const [backlogPriority, setBacklogPriority] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedBacklogIds, setSelectedBacklogIds] = useState<string[]>([]);
  const [commandQuery, setCommandQuery] = useState('');

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // New workspace states
  const [reqSearch, setReqSearch] = useState('');
  const [reqTypeFilter, setReqTypeFilter] = useState<'all' | 'functional' | 'non-functional'>('all');
  const [reqStatusFilter, setReqStatusFilter] = useState<'all' | Requirement['status']>('all');
  const [reqPriorityFilter, setReqPriorityFilter] = useState<'all' | Requirement['priority']>('all');
  const [reqDetailOpen, setReqDetailOpen] = useState<Requirement | null>(null);
  const [isAIExtractOpen, setIsAIExtractOpen] = useState(false);
  const [connectedIntegrations, setConnectedIntegrations] = useState<IntegrationName[]>(['GitHub']);
  const [connectingName, setConnectingName] = useState<IntegrationName | null>(null);
  const [isGenerateDocOpen, setIsGenerateDocOpen] = useState(false);
  const [isGenerateArchOpen, setIsGenerateArchOpen] = useState(false);
  const [architectureDiagram, setArchitectureDiagram] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState('general');
  const [settingsLanguage, setSettingsLanguage] = useState('English');
  const [settingsTimezone, setSettingsTimezone] = useState('Asia/Kolkata');
  const [settingsDateFormat, setSettingsDateFormat] = useState('DD MMM YYYY');
  const [settingsLandingPage, setSettingsLandingPage] = useState('Dashboard');
  const [compactMode, setCompactMode] = useState(false);
  const [aiModel, setAiModel] = useState('GPT-4o mini');
  const [aiTokenLimit, setAiTokenLimit] = useState('4000');
  const [agentEnabled, setAgentEnabled] = useState<Record<string, boolean>>({ pm: true, ba: true, arch: true, sm: true, qa: true });
  const [agentLogs, setAgentLogs] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [notifyAIComplete, setNotifyAIComplete] = useState(true);
  const [notifyTaskUpdates, setNotifyTaskUpdates] = useState(true);
  const [defaultTemplate, setDefaultTemplate] = useState('Agile Software Project');
  const [defaultPriority, setDefaultPriority] = useState('Medium');
  const [apiWebhookUrl, setApiWebhookUrl] = useState('');
  const [customPrompt, setCustomPrompt] = useState('You are a helpful product management assistant. Provide structured, actionable recommendations.');
  const [automationEnabled, setAutomationEnabled] = useState(false);
  const [featureFlags, setFeatureFlags] = useState({ experimental: false, aiSuggestions: true, betaAnalytics: false });
  const [simulation, setSimulation] = useState<{ label: string; value: string; tone: 'rose' | 'amber' | 'emerald' }[] | null>(null);
  const [estimatorIdea, setEstimatorIdea] = useState('A SaaS platform where small teams can plan projects, generate user stories with AI and track sprints.');
  const [estimatorResult, setEstimatorResult] = useState<null | { timeline: string; team: string; complexity: string; cost: string }>(null);
  const [estimatorLoading, setEstimatorLoading] = useState(false);
  const [simulatorScenario, setSimulatorScenario] = useState('Developer leaves the team');

  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDark = appearance === 'Dark';
  const theme = useMemo(() => ({ ...(isDark ? THEMES.dark : THEMES.light), accent: ACCENT_COLORS[accentColor] || ACCENT_COLORS.Blue }), [isDark, accentColor]);
  const containerStyle = { backgroundColor: theme.bgMain, color: theme.textMain };
  const panelStyle = { backgroundColor: theme.bgPanel, borderColor: theme.borderMain };
  const cardStyle = { backgroundColor: theme.bgCard, color: theme.textMain, borderColor: theme.borderMain };
  const inputStyle = { backgroundColor: theme.bgInput, borderColor: theme.borderMain, color: theme.textMain };
  const mutedTextStyle = { color: theme.textMuted };
  const dimTextStyle = { color: theme.textDim };
  const borderStyle = { borderColor: theme.borderMain };
  const accentStyle = { color: theme.accent };

  const showToast = useCallback((type: Toast['type'], message: string) => {
    if (!notifyToast && type !== 'error') return;
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3200);
  }, [notifyToast]);

  const confirmAction = (title: string, message: string, onConfirm: () => void) => setConfirmDialog({ title, message, onConfirm });
  const openInWorkspace = (tab: string = 'overview') => { setWorkspaceTab(tab); setActiveView('workspace'); };

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('smartpm-state-v3');
    if (saved) {
      try {
        const s = JSON.parse(saved);
        if (s.projects) setProjects(s.projects);
        if (s.chats) setChats(s.chats);
        if (s.messagesByChat) setMessagesByChat(s.messagesByChat);
        if (s.requirements) setRequirements(s.requirements);
        if (s.userStories) setUserStories(s.userStories);
        if (s.sprints) setSprints(s.sprints);
        if (s.roadmapItems) setRoadmapItems(s.roadmapItems);
        if (s.projectRisks) setProjectRisks(s.projectRisks);
        if (s.projectDecisions) setProjectDecisions(s.projectDecisions);
        if (s.documents) setDocuments(s.documents);
        if (s.appearance) setAppearance(s.appearance);
        if (s.accentColor) setAccentColor(s.accentColor);
        if (s.savedFontSizeScale !== undefined) setSavedFontSizeScale(s.savedFontSizeScale);
        if (s.followSystem !== undefined) setFollowSystem(s.followSystem);
        if (s.profileName) setProfileName(s.profileName);
        if (s.profileRole) setProfileRole(s.profileRole);
        if (s.profileEmail) setProfileEmail(s.profileEmail);
        if (s.twoFactorEnabled !== undefined) setTwoFactorEnabled(s.twoFactorEnabled);
        if (s.aiProvider) setAiProvider(s.aiProvider);
        if (s.aiTemperature) setAiTemperature(s.aiTemperature);
        if (s.aiResponseStyle) setAiResponseStyle(s.aiResponseStyle);
        if (s.sprintDuration) setSprintDuration(s.sprintDuration);
        if (s.estimationScale) setEstimationScale(s.estimationScale);
        if (s.notifyToast !== undefined) setNotifyToast(s.notifyToast);
        if (s.notifySound !== undefined) setNotifySound(s.notifySound);
        if (s.notifyDeadline !== undefined) setNotifyDeadline(s.notifyDeadline);
        if (s.settingsLanguage) setSettingsLanguage(s.settingsLanguage);
        if (s.settingsTimezone) setSettingsTimezone(s.settingsTimezone);
        if (s.settingsDateFormat) setSettingsDateFormat(s.settingsDateFormat);
        if (s.settingsLandingPage) setSettingsLandingPage(s.settingsLandingPage);
        if (s.compactMode !== undefined) setCompactMode(s.compactMode);
        if (s.aiModel) setAiModel(s.aiModel);
        if (s.aiTokenLimit) setAiTokenLimit(s.aiTokenLimit);
        if (s.agentEnabled) setAgentEnabled(s.agentEnabled);
        if (s.agentLogs !== undefined) setAgentLogs(s.agentLogs);
        if (s.notifyEmail !== undefined) setNotifyEmail(s.notifyEmail);
        if (s.notifyAIComplete !== undefined) setNotifyAIComplete(s.notifyAIComplete);
        if (s.notifyTaskUpdates !== undefined) setNotifyTaskUpdates(s.notifyTaskUpdates);
        if (s.defaultTemplate) setDefaultTemplate(s.defaultTemplate);
        if (s.defaultPriority) setDefaultPriority(s.defaultPriority);
        if (s.automationEnabled !== undefined) setAutomationEnabled(s.automationEnabled);
        if (s.featureFlags) setFeatureFlags(s.featureFlags);
        if (s.customPrompt) setCustomPrompt(s.customPrompt);
      } catch (e) { console.error(e); }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('smartpm-state-v3', JSON.stringify({
      projects, chats, messagesByChat, requirements, userStories, sprints, roadmapItems, projectRisks, projectDecisions, documents,
      appearance, accentColor, savedFontSizeScale, followSystem,
      profileName, profileRole, profileEmail, twoFactorEnabled, aiProvider, aiTemperature, aiResponseStyle,
      sprintDuration, estimationScale, notifyToast, notifySound, notifyDeadline,
      settingsLanguage, settingsTimezone, settingsDateFormat, settingsLandingPage, compactMode,
      aiModel, aiTokenLimit, agentEnabled, agentLogs, notifyEmail, notifyAIComplete, notifyTaskUpdates,
      defaultTemplate, defaultPriority, automationEnabled, featureFlags, customPrompt,
    }));
  }, [projects, chats, messagesByChat, requirements, userStories, sprints, roadmapItems, projectRisks, projectDecisions, documents, appearance, accentColor, savedFontSizeScale, followSystem, profileName, profileRole, profileEmail, twoFactorEnabled, aiProvider, aiTemperature, aiResponseStyle, sprintDuration, estimationScale, notifyToast, notifySound, notifyDeadline, settingsLanguage, settingsTimezone, settingsDateFormat, settingsLandingPage, compactMode, aiModel, aiTokenLimit, agentEnabled, agentLogs, notifyEmail, notifyAIComplete, notifyTaskUpdates, defaultTemplate, defaultPriority, automationEnabled, featureFlags, customPrompt, isInitialized]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = (dark: boolean) => { if (followSystem) setAppearance(dark ? 'Dark' : 'Light'); };
    apply(mq.matches);
    const handler = (e: MediaQueryListEvent) => apply(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [followSystem]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setIsCommandPaletteOpen(true); setCommandQuery(''); }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') { e.preventDefault(); handleNewChat(); }
      if (e.key === 'Escape') {
        setContextMenu(null); setIsCommandPaletteOpen(false); setIsNewProjectModalOpen(false);
        setIsNewRequirementModalOpen(false); setIsNewSprintModalOpen(false); setIsStoryModalOpen(false);
        setIsProjectSwitcherOpen(false); setIsNotificationsOpen(false); setPreviewDocument(null);
        setIsSettingsOpen(false); setIsProfileMenuOpen(false); setIsAIExtractOpen(false);
        setIsGenerateDocOpen(false); setIsGenerateArchOpen(false); setConnectingName(null);
        setReqDetailOpen(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.continuous = true; recognition.interimResults = false; recognition.lang = 'en-US';
    recognition.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript;
      setInputText((prev) => (prev ? prev + ' ' : '') + transcript);
    };
    recognition.onerror = (event: any) => {
      if (event.error === 'network') showToast('error', 'Voice requires internet.');
      else if (event.error === 'not-allowed') showToast('error', 'Microphone denied.');
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => { if (recognitionRef.current) recognitionRef.current.stop(); };
  }, [showToast]);

  const toggleListening = () => {
    if (!recognitionRef.current) return showToast('error', 'Browser does not support Speech Recognition.');
    if (isListening) { recognitionRef.current.stop(); setIsListening(false); }
    else { recognitionRef.current.start(); setIsListening(true); }
  };

  const scrollToBottom = useCallback(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, []);
  useEffect(() => { scrollToBottom(); }, [messagesByChat, activeChatId, scrollToBottom]);

  useEffect(() => {
    const handleClickOutside = () => { setContextMenu(null); setIsProjectSwitcherOpen(false); setIsNotificationsOpen(false); setIsProfileMenuOpen(false); };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);
    if (selectedFiles.length + newFiles.length > 10) return showToast('error', 'Max 10 files');
    setSelectedFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };
  const handleRemoveFile = (index: number) => setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.length) setSelectedFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)].slice(0, 10));
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() && selectedFiles.length === 0) return;
    let chatId = activeChatId;
    const attachments: MessageAttachment[] = selectedFiles.map(f => ({ name: f.name, type: f.type, size: f.size }));

    if (!chatId) {
      chatId = `chat-${Date.now()}`;
      const newChat: Chat = { id: chatId, projectId: activeProjectId, title: inputText.slice(0, 40) || 'New Chat', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), archived: false, pinned: false, messageCount: 1 };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(chatId);
    } else {
      setChats(prev => prev.map(c => c.id === chatId ? { ...c, updatedAt: new Date().toISOString(), messageCount: c.messageCount + 1 } : c));
    }

    const newMessage: Message = { id: Date.now().toString(), chatId, role: 'user', content: inputText, createdAt: new Date().toISOString(), attachments: attachments.length ? attachments : undefined };
    setMessagesByChat(prev => ({ ...prev, [chatId!]: [...(prev[chatId!] || []), newMessage] }));
    const captured = inputText;
    setInputText(''); setSelectedFiles([]); setIsGenerating(true);

    let aiContent = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...(messagesByChat[chatId!] || []), newMessage].map(m => ({ role: m.role, content: m.content })),
          model: aiProvider === 'OpenAI' ? 'gpt-4o-mini' : aiProvider === 'Anthropic' ? 'claude-3-5-sonnet' : 'local',
          temperature: aiTemperature / 100,
        }),
      });
      if (res.ok) aiContent = (await res.json()).content ?? '';
    } catch { /* fall through */ }

    if (!aiContent) aiContent = generateAIResponse(captured, activeProject);

    const aiMessage: Message = { id: (Date.now() + 1).toString(), chatId, role: 'assistant', content: aiContent, createdAt: new Date().toISOString(), feedback: null, agent: activeAgent };
    setMessagesByChat(prev => ({ ...prev, [chatId!]: [...(prev[chatId!] || []), aiMessage] }));
    setIsGenerating(false);
  };

  const generateAIResponse = (input: string, project: Project | undefined): string => {
    const ctx = project ? `\n\n*Context: ${project.name} | ${project.techStack.join(', ')}*` : '';
    if (input.toLowerCase().includes('prd')) {
      return `# Product Requirements Document\n\n## 1. Problem Statement\nBuilding ${project?.name || 'a new product'}.${ctx}\n\n## 2. Target Users\n- Primary: End users\n- Secondary: Admins\n\n## 3. Functional Requirements\n1. User authentication\n2. Core features\n3. Data persistence\n\n## 4. User Stories\n- As a user, I want to navigate easily\n- As an admin, I want to manage users\n\n## 5. Success Metrics\n- 40% MAU growth\n- NPS > 40`;
    }
    if (input.toLowerCase().includes('user stor') || input.toLowerCase().includes('stories')) {
      return `# Generated User Stories\n\n### US-01: User Registration\n**As a** new user\n**I want** to create an account\n**So that** I can access the platform\n\n**Acceptance Criteria:**\n- [ ] Email validation\n- [ ] Password strength\n- [ ] OTP verification\n\n**Story Points:** 5\n\n### US-02: User Login\n**As a** registered user\n**I want** to log in\n**So that** I can access my dashboard\n\n**Acceptance Criteria:**\n- [ ] Email/password validation\n- [ ] Remember me\n- [ ] Forgot password\n\n**Story Points:** 3`;
    }
    return `I understand you're asking about "${input}".${ctx}\n\nI can help with:\n- **PRD Generation**\n- **User Stories**\n- **Sprint Planning**\n- **Task Creation**\n- **Architecture Design**\n- **Risk Analysis**`;
  };

  const openContextMenu = (e: React.MouseEvent, chatId: string) => {
    if (isMultiSelectMode) return;
    e.stopPropagation();
    setContextMenu({ id: chatId, x: Math.min(e.clientX, window.innerWidth - 220), y: Math.min(e.clientY, window.innerHeight - 300) });
  };
  const handleNewChat = () => { setActiveChatId(null); setInputText(''); setSelectedFiles([]); setActiveView('assistant'); setIsMobileChatListOpen(false); };
  const handleSelectChat = (chatId: string) => { if (isMultiSelectMode) return toggleChatSelection(chatId); setActiveChatId(chatId); setActiveView('assistant'); setIsSidebarOpen(false); setIsMobileChatListOpen(false); };
  const toggleChatSelection = (chatId: string) => setSelectedChatIds(prev => prev.includes(chatId) ? prev.filter(id => id !== chatId) : [...prev, chatId]);
  const exitMultiSelectMode = () => { setIsMultiSelectMode(false); setSelectedChatIds([]); };
  const handleBulkDelete = () => confirmAction('Delete Chats', `Delete ${selectedChatIds.length} chats?`, () => { setChats(prev => prev.filter(c => !selectedChatIds.includes(c.id))); setPinnedChatIds(prev => prev.filter(id => !selectedChatIds.includes(id))); exitMultiSelectMode(); showToast('success', 'Chats deleted'); });
  const handleBulkArchive = () => { setChats(prev => prev.map(c => selectedChatIds.includes(c.id) ? { ...c, archived: true } : c)); exitMultiSelectMode(); showToast('success', 'Chats archived'); };
  const handleBulkPin = () => { setPinnedChatIds(prev => { const allPinned = selectedChatIds.every(id => prev.includes(id)); return allPinned ? prev.filter(id => !selectedChatIds.includes(id)) : [...new Set([...prev, ...selectedChatIds])]; }); exitMultiSelectMode(); };
  const handleDeleteChat = (chatId: string) => confirmAction('Delete Chat', 'Delete this chat?', () => { setChats(prev => prev.filter(c => c.id !== chatId)); if (activeChatId === chatId) setActiveChatId(null); showToast('success', 'Chat deleted'); });
  const handlePinChat = (chatId: string) => { setPinnedChatIds(prev => prev.includes(chatId) ? prev.filter(id => id !== chatId) : [...prev, chatId]); setContextMenu(null); };
  const handleArchiveChat = (chatId: string) => { setChats(prev => prev.map(c => c.id === chatId ? { ...c, archived: true } : c)); setContextMenu(null); showToast('success', 'Chat archived'); };
  const handleRenameClick = (chatId: string) => { const chat = chats.find(c => c.id === chatId); if (chat) { setRenamingChat({ id: chatId, title: chat.title }); setRenameInputValue(chat.title); setContextMenu(null); } };
  const handleSaveRename = () => { if (renamingChat && renameInputValue.trim()) setChats(prev => prev.map(c => c.id === renamingChat.id ? { ...c, title: renameInputValue.trim() } : c)); setRenamingChat(null); };

  const handleCreateProject = () => {
    if (!newProjectForm.name.trim()) return showToast('error', 'Project name required');
    const project: Project = { id: `proj-${Date.now()}`, name: newProjectForm.name, description: newProjectForm.description, status: 'planning', progress: 0, createdAt: new Date().toISOString().split('T')[0], updatedAt: new Date().toISOString().split('T')[0], color: theme.accent, techStack: newProjectForm.techStack.split(',').map(s => s.trim()).filter(Boolean), members: 1 };
    setProjects(prev => [project, ...prev]);
    setActiveProjectId(project.id);
    setNewProjectForm({ name: '', description: '', techStack: '' });
    setIsNewProjectModalOpen(false);
    showToast('success', 'Project created');
  };
  const handleDeleteProject = (projectId: string) => confirmAction('Delete Project', 'Delete project and all related data?', () => { setProjects(prev => prev.filter(p => p.id !== projectId)); showToast('success', 'Project deleted'); });

  const openNewRequirement = () => { setEditingRequirement(null); setNewRequirementForm({ title: '', description: '', type: 'functional', priority: 'high' }); setIsNewRequirementModalOpen(true); };
  const openEditRequirement = (req: Requirement) => { setEditingRequirement(req); setNewRequirementForm({ title: req.title, description: req.description, type: req.type, priority: req.priority }); setIsNewRequirementModalOpen(true); };
  const handleSaveRequirement = () => {
    if (!newRequirementForm.title.trim()) return showToast('error', 'Title required');
    if (editingRequirement) {
      setRequirements(prev => prev.map(r => r.id === editingRequirement.id ? { ...r, ...newRequirementForm } : r));
      showToast('success', 'Requirement updated');
    } else {
      const req: Requirement = { id: `req-${Date.now()}`, projectId: activeProjectId, ...newRequirementForm, status: 'draft', createdAt: new Date().toISOString().split('T')[0] };
      setRequirements(prev => [req, ...prev]);
      showToast('success', 'Requirement created');
    }
    setIsNewRequirementModalOpen(false); setEditingRequirement(null);
  };
  const handleDeleteRequirement = (id: string) => confirmAction('Delete Requirement', 'Remove this requirement?', () => { setRequirements(prev => prev.filter(r => r.id !== id)); showToast('success', 'Requirement deleted'); });
  const handleRequirementStatusChange = (id: string, status: Requirement['status']) => { setRequirements(prev => prev.map(r => r.id === id ? { ...r, status } : r)); showToast('success', `Status → ${status}`); };

  const handleConvertReqToStory = (req: Requirement) => {
    setEditingStory(null);
    setStoryForm({ id: '', projectId: activeProjectId, requirementId: req.id, title: req.title, asA: 'user', iWant: req.description.toLowerCase(), soThat: 'the requirement is fulfilled', acceptanceCriteria: [`Verify ${req.title}`], storyPoints: req.priority === 'high' ? 8 : req.priority === 'medium' ? 5 : 3, priority: req.priority, status: 'backlog' });
    setIsStoryModalOpen(true);
  };

  const handleExportRequirements = () => {
    const rows = [['ID', 'Title', 'Description', 'Type', 'Priority', 'Status', 'Linked Stories'], ...projectRequirements.map((r, i) => [`REQ-${String(i + 1).padStart(2, '0')}`, r.title, r.description, r.type, r.priority, r.status, String(projectStories.filter(s => s.requirementId === r.id).length)])];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `requirements-${activeProjectId}.csv`; a.click(); URL.revokeObjectURL(url);
    showToast('success', 'Requirements exported');
  };

  const handleAIExtractRequirements = (text: string) => {
    const parsed = parseRequirementsFromMarkdown(text);
    if (parsed.length === 0) return showToast('error', 'No requirements detected');
    const newReqs: Requirement[] = parsed.map((p, i) => ({ id: `req-${Date.now()}-${i}`, projectId: activeProjectId, title: p.title, description: p.description, type: p.type, priority: 'high', status: 'draft', createdAt: new Date().toISOString().split('T')[0] }));
    setRequirements(prev => [...newReqs, ...prev]);
    setIsAIExtractOpen(false);
    showToast('success', `Imported ${newReqs.length} requirements`);
  };

  const handleImportAIStories = (parsed: ParsedStory[]) => {
    if (!parsed.length) return showToast('error', 'No structured stories detected');
    const newStories: UserStory[] = parsed.map(p => ({ id: `us-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, projectId: activeProjectId, title: p.title, asA: 'user', iWant: p.title.toLowerCase(), soThat: 'the goal is met', acceptanceCriteria: p.acceptance.length ? p.acceptance : ['As described'], storyPoints: p.points, priority: 'medium', status: 'backlog' }));
    setUserStories(prev => [...newStories, ...prev]);
    showToast('success', `Imported ${newStories.length} stories`);
  };

  const openNewStory = () => { setEditingStory(null); setStoryForm({ id: '', projectId: activeProjectId, title: '', asA: '', iWant: '', soThat: '', acceptanceCriteria: [], storyPoints: 3, priority: 'medium', status: 'backlog' }); setIsStoryModalOpen(true); };
  const openEditStory = (story: UserStory) => { setEditingStory(story); setStoryForm({ ...story }); setIsStoryModalOpen(true); };
  const handleSaveStory = () => {
    if (!storyForm.title.trim()) return showToast('error', 'Title required');
    if (editingStory) { setUserStories(prev => prev.map(s => s.id === editingStory.id ? { ...s, ...storyForm } : s)); showToast('success', 'Story updated'); }
    else { setUserStories(prev => [{ ...storyForm, id: `us-${Date.now()}`, projectId: activeProjectId }, ...prev]); showToast('success', 'Story created'); }
    setIsStoryModalOpen(false); setEditingStory(null);
  };
  const handleDeleteStory = (id: string) => confirmAction('Delete Story', 'Remove this story?', () => { setUserStories(prev => prev.filter(s => s.id !== id)); showToast('success', 'Story deleted'); });
  const handleStoryDragStart = (e: React.DragEvent, storyId: string) => e.dataTransfer.setData('storyId', storyId);
  const handleStoryDrop = (e: React.DragEvent, newStatus: UserStory['status']) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('storyId');
    if (!id) return;
    setUserStories(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
    showToast('success', `Moved to ${newStatus.replace('_', ' ')}`);
  };

  const handleCreateSprint = () => {
    if (!newSprintForm.name.trim() || !newSprintForm.startDate || !newSprintForm.endDate) return showToast('error', 'Name, start and end dates required');
    const sprint: Sprint = { id: `sprint-${Date.now()}`, projectId: activeProjectId, ...newSprintForm, status: 'planning' };
    setSprints(prev => [...prev, sprint]);
    if (newSprintForm.storyIds.length) setUserStories(prev => prev.map(s => newSprintForm.storyIds.includes(s.id) ? { ...s, sprintId: sprint.id, status: 'todo' } : s));
    setNewSprintForm({ name: '', goal: '', startDate: '', endDate: '', storyIds: [] });
    setIsNewSprintModalOpen(false);
    showToast('success', 'Sprint created');
  };
  const handleStartSprint = (id: string) => { setSprints(prev => prev.map(s => s.id === id ? { ...s, status: 'active' } : s)); showToast('success', 'Sprint started'); };
  const handleCompleteSprint = (id: string) => { setSprints(prev => prev.map(s => s.id === id ? { ...s, status: 'completed' } : s)); showToast('success', 'Sprint completed'); };

  const handleGenerateDocument = (type: string) => {
    const doc: GeneratedDoc = { id: `doc-${Date.now()}`, type, title: `${type} — ${activeProject?.name || 'Project'}`, content: `# ${type} Document\n\n## Overview\nGenerated for **${activeProject?.name || 'your project'}**.\n\n## Details\n- Created: ${formatDisplayDate(new Date())}\n- Context: ${activeProject?.description || ''}\n\n## Sections\n### 1. Introduction\nContent generated based on your project context.\n\n### 2. Requirements\n${projectRequirements.map(r => `- ${r.title}`).join('\n')}\n\n### 3. Next Steps\n- Review\n- Approve\n- Implement`, createdAt: new Date().toISOString() };
    setDocuments(prev => [doc, ...prev]);
    setPreviewDocument(doc);
    showToast('success', `${type} generated`);
  };
  const handleDownloadDoc = (doc: GeneratedDoc) => {
    const blob = new Blob([doc.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${doc.title.replace(/[^a-z0-9]/gi, '_')}.md`; a.click(); URL.revokeObjectURL(url);
    showToast('success', 'Downloaded');
  };

  const handleFeedback = (chatId: string, messageId: string, vote: 'up' | 'down') => {
    setMessagesByChat(prev => ({ ...prev, [chatId]: prev[chatId].map(m => m.id === messageId ? { ...m, feedback: m.feedback === vote ? null : vote } : m) }));
    showToast('success', vote === 'up' ? 'Thanks!' : 'Feedback recorded');
  };
  const handleRegenerate = (chatId: string, messageId: string) => {
    showToast('info', 'Regenerating...');
    setTimeout(() => showToast('success', 'Regenerated'), 1000);
  };

  const addAIToBacklog = (content: string) => {
    const firstLine = content.split('\n').find(l => l.trim() && !l.startsWith('#'))?.slice(0, 60) || 'AI Generated Story';
    setEditingStory(null);
    setStoryForm({ id: '', projectId: activeProjectId, title: firstLine, asA: 'user', iWant: 'to use this feature', soThat: 'I can benefit', acceptanceCriteria: ['As described by AI'], storyPoints: 5, priority: 'medium', status: 'backlog' });
    setIsStoryModalOpen(true);
  };
  const addAIAsRequirement = (content: string) => {
    const firstLine = content.split('\n').find(l => l.trim() && !l.startsWith('#'))?.slice(0, 60) || 'AI Generated Requirement';
    setEditingRequirement(null);
    setNewRequirementForm({ title: firstLine, description: content.slice(0, 300), type: 'functional', priority: 'high' });
    setIsNewRequirementModalOpen(true);
  };

  const handleExportProjectSummary = () => {
    if (!activeProject) return showToast('error', 'Select a project first');
    const summary = {
      exportedAt: new Date().toISOString(),
      project: activeProject,
      health: projectHealth,
      requirements: projectRequirements,
      stories: projectStories,
      sprints: projectSprints,
      roadmap: projectRoadmapItems,
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartpm-${activeProject.id}-summary.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Project summary exported');
  };

  const handleExportData = () => {
    const dataStr = localStorage.getItem('smartpm-state-v3') || '{}';
    const blob = new Blob([dataStr], { type: 'application/json' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `smartpm-backup-${new Date().toISOString().split('T')[0]}.json`; a.click(); URL.revokeObjectURL(url);
    showToast('success', 'Exported');
  };
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.projects && json.chats) { localStorage.setItem('smartpm-state-v3', JSON.stringify(json)); showToast('success', 'Imported! Reloading...'); setTimeout(() => window.location.reload(), 1000); }
        else showToast('error', 'Invalid backup file');
      } catch { showToast('error', 'Failed to parse JSON'); }
    };
    reader.readAsText(file); e.target.value = '';
  };
  const handleResetData = () => confirmAction('Reset Workspace', 'Wipe all data? Cannot be undone.', () => { localStorage.removeItem('smartpm-state-v3'); window.location.reload(); });

  const handleConnectIntegration = (name: IntegrationName) => setConnectingName(name);
  const handleDisconnectIntegration = (name: IntegrationName) => { setConnectedIntegrations(prev => prev.filter(n => n !== name)); showToast('success', `${name} disconnected`); };
  const handleGenerateArchitecture = (kind: string) => { setArchitectureDiagram(kind); setIsGenerateArchOpen(false); showToast('success', 'Diagram generated'); };
  const handleRunSimulation = () => { setSimulation([{ label: 'Delivery date', value: '+ 6 days', tone: 'rose' }, { label: 'Cost impact', value: '+ $4,200', tone: 'rose' }, { label: 'Risk level', value: 'High', tone: 'amber' }, { label: 'Quality impact', value: 'Unchanged', tone: 'emerald' }]); showToast('success', 'Simulation complete'); };
  const handleEstimate = async () => { setEstimatorLoading(true); await new Promise(r => setTimeout(r, 1200)); setEstimatorResult({ timeline: '10–12 weeks', team: '4–5 people', complexity: 'Medium-High', cost: '$48k – $62k' }); setEstimatorLoading(false); showToast('success', 'Estimate ready'); };
  const handleLogout = () => showToast('info', 'Connect an authentication provider to enable sign out.');

  const filteredChats = useMemo(() => {
    let filtered = chats.filter(c => chatFilter === 'archived' ? c.archived : !c.archived);
    if (searchQuery) filtered = filtered.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()));
    return filtered.sort((a, b) => { const aP = pinnedChatIds.includes(a.id), bP = pinnedChatIds.includes(b.id); if (aP && !bP) return -1; if (!aP && bP) return 1; return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(); });
  }, [chats, searchQuery, pinnedChatIds, chatFilter]);

  const activeProject = projects.find(p => p.id === activeProjectId);
  const projectStories = userStories.filter(s => s.projectId === activeProjectId);
  const projectSprints = sprints.filter(s => s.projectId === activeProjectId);
  const projectRoadmapItems = roadmapItems.filter(item => item.projectId === activeProjectId);
  const projectRequirements = requirements.filter(r => r.projectId === activeProjectId);
  const activeMessages = activeChatId ? (messagesByChat[activeChatId] || []) : [];
  const unreadCount = notifications.filter(n => !n.read).length;

  const scopedProjects = dashboardScope === 'all' ? projects : projects.filter(p => p.id === activeProjectId);
  const scopedStories = dashboardScope === 'all' ? userStories : userStories.filter(s => s.projectId === activeProjectId);
  const scopedSprints = dashboardScope === 'all' ? sprints : sprints.filter(s => s.projectId === activeProjectId);
  const scopedRequirements = dashboardScope === 'all' ? requirements : requirements.filter(r => r.projectId === activeProjectId);

  const activeSprint = scopedSprints.find(s => s.status === 'active');
  const activeSprintStories = activeSprint ? userStories.filter(s => activeSprint.storyIds.includes(s.id)) : [];
  const sprintDone = activeSprintStories.filter(s => s.status === 'done').length;
  const sprintTotal = activeSprintStories.length || 1;
  const sprintProgress = (sprintDone / sprintTotal) * 100;
  const sprintDaysLeft = activeSprint ? Math.max(0, Math.ceil((new Date(activeSprint.endDate).getTime() - Date.now()) / 86400000)) : 0;

  const unassignedHighPriority = scopedStories.filter(s => s.priority === 'high' && s.status !== 'done' && !s.assignee);
  const pendingRequirements = scopedRequirements.filter(r => r.status === 'draft' || r.status === 'review');

  let nextBestAction = null;
  if (!dismissedInsights.includes('nba')) {
    if (unassignedHighPriority.length > 0) nextBestAction = { title: 'Assign unassigned high-priority stories', desc: `${unassignedHighPriority.length} stories need owners.`, actionLabel: 'Review Backlog', action: () => openInWorkspace('backlog') };
    else if (pendingRequirements.length > 0) nextBestAction = { title: 'Approve pending requirements', desc: `${pendingRequirements.length} await review.`, actionLabel: 'Review Requirements', action: () => openInWorkspace('requirements') };
    else if (activeSprint && sprintDaysLeft <= 3 && sprintProgress < 80) nextBestAction = { title: 'Sprint deadline approaching', desc: `${sprintDaysLeft} days left.`, actionLabel: 'Generate Retro', action: () => { setActiveView('assistant'); setInputText('Generate a sprint retrospective'); } };
    else nextBestAction = { title: 'Project is on track!', desc: 'Consider generating a PRD for the next feature.', actionLabel: 'Generate PRD', action: () => { setActiveView('assistant'); setInputText('Generate a PRD for a new feature'); } };
  }

  const recentActivity = useMemo(() => {
    const activity: any[] = [];
    if (scopedStories.length > 0) activity.push({ text: `${scopedStories[0].title} was updated`, time: 'Just now', icon: CheckCircle2, color: theme.successGreen });
    if (documents.length > 0) activity.push({ text: `Generated ${documents[0].type} document`, time: '2 hours ago', icon: FileText, color: theme.accent });
    if (scopedRequirements.length > 0) activity.push({ text: `Requirement "${scopedRequirements[0].title}" added`, time: 'Yesterday', icon: ClipboardList, color: '#f97316' });
    return activity;
  }, [scopedStories, documents, scopedRequirements, theme]);

  const kanbanColumns: { id: UserStory['status']; label: string; color: string; stories: UserStory[] }[] = [
    { id: 'backlog', label: 'Backlog', color: '#6b7280', stories: projectStories.filter(s => s.status === 'backlog') },
    { id: 'todo', label: 'To Do', color: '#3b82f6', stories: projectStories.filter(s => s.status === 'todo') },
    { id: 'in_progress', label: 'In Progress', color: '#f97316', stories: projectStories.filter(s => s.status === 'in_progress') },
    { id: 'review', label: 'Review', color: '#a855f7', stories: projectStories.filter(s => s.status === 'review') },
    { id: 'done', label: 'Done', color: '#22c55e', stories: projectStories.filter(s => s.status === 'done') },
  ];

  const projectHealth = useMemo(() => {
    const total = projectStories.length || 1;
    const done = projectStories.filter(s => s.status === 'done').length;
    const inProgress = projectStories.filter(s => s.status === 'in_progress').length;
    const completion = (done / total) * 100;
    const as = projectSprints.find(s => s.status === 'active');
    const daysLeft = as ? Math.max(0, Math.ceil((new Date(as.endDate).getTime() - Date.now()) / 86400000)) : 0;
    const highRem = projectStories.filter(s => s.priority === 'high' && s.status !== 'done').length;
    let risk: 'low' | 'medium' | 'high' = 'low';
    if (highRem > 3 && daysLeft < 5) risk = 'high';
    else if (highRem > 1 || inProgress > 3) risk = 'medium';
    const score = Math.round(Math.min(100, completion * 0.6 + (100 - highRem * 10) * 0.4));
    return { completion, riskLevel: risk, sprintDaysLeft: daysLeft, highPriorityRemaining: highRem, score };
  }, [projectStories, projectSprints]);

  const teamWorkload = useMemo(() => {
    const members = ['John D.', 'Jane S.', 'Mike R.', 'Sarah L.'];
    return members.map(name => {
      const pts = projectStories.filter(s => s.assignee === name && s.status !== 'done').reduce((a, b) => a + b.storyPoints, 0);
      const cap = name === 'Jane S.' ? 10 : name === 'Mike R.' ? 10 : 8;
      return { name, role: name === 'Mike R.' ? 'Designer' : 'Engineer', pts, cap, over: pts > cap };
    });
  }, [projectStories]);

  // =========================================================
  // RENDER: DASHBOARD
  // =========================================================
  const renderDashboard = () => (
    <div className="spm-page-content flex-1 overflow-y-auto p-3 sm:p-6">
      <div className="spm-page-header flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
            Welcome back, {profileName.split(' ')[0]}!
            {dashboardScope === 'all'
              ? <button onClick={() => setDashboardScope('active')} className="text-xs font-medium px-2 py-0.5 rounded-full border ml-2" style={inputStyle}>All Projects</button>
              : <button onClick={() => setDashboardScope('all')} className="text-xs font-medium px-2 py-0.5 rounded-full border ml-2" style={{ backgroundColor: `${theme.accent}15`, borderColor: theme.accent, color: theme.accent }}>{activeProject?.name}</button>}
          </h1>
          <p style={mutedTextStyle}>Here's your project intelligence for {formatDashboardDate()}.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <button onClick={() => setIsDashboardCustomizeOpen(v => !v)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm" style={inputStyle}><Sliders size={14}/>Customize</button>
            {isDashboardCustomizeOpen && <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-xl border p-3 shadow-xl space-y-3" style={cardStyle}><p className="text-xs font-semibold">Dashboard widgets</p>{([{key:'focus',label:"Today's focus"},{key:'recentProjects',label:'Recent projects'},{key:'onboarding',label:'Getting started'}] as const).map(item=><label key={item.key} className="flex items-center justify-between text-xs cursor-pointer"><span>{item.label}</span><input type="checkbox" checked={dashboardWidgets[item.key]} onChange={e=>setDashboardWidgets(v=>({...v,[item.key]:e.target.checked}))} /></label>)}</div>}
          </div>
          <button onClick={() => setIsNewProjectModalOpen(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium" style={inputStyle}><Plus size={14} />New Project</button>
          <button onClick={openNewRequirement} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium" style={inputStyle}><ClipboardList size={14} />Add Requirement</button>
          <button onClick={() => { setActiveView('assistant'); setInputText('Generate a PRD for the current project'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}><Sparkles size={14} />Generate PRD</button>
        </div>
      </div>

      {nextBestAction && (
        <div className="rounded-2xl border-l-4 p-4 mb-6 flex items-start justify-between shadow-sm" style={{ backgroundColor: `${theme.accent}08`, borderColor: theme.accent, borderTop: `1px solid ${theme.borderMain}`, borderRight: `1px solid ${theme.borderMain}`, borderBottom: `1px solid ${theme.borderMain}` }}>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl mt-0.5" style={{ backgroundColor: `${theme.accent}20` }}><Sparkles size={18} style={accentStyle} /></div>
            <div>
              <h3 className="font-semibold text-sm">AI Next Best Action</h3>
              <p className="text-sm mt-1 font-medium">{nextBestAction.title}</p>
              <p className="text-xs mt-0.5" style={mutedTextStyle}>{nextBestAction.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={nextBestAction.action} className="px-4 py-2 rounded-xl text-xs font-medium text-white" style={{ backgroundColor: theme.accent }}>{nextBestAction.actionLabel}</button>
            <button onClick={() => setDismissedInsights(prev => [...prev, 'nba'])} className="p-2 rounded-lg" style={mutedTextStyle}><X size={16} /></button>
          </div>
        </div>
      )}

      {/* Upcoming delivery checkpoint */}
      <section className="rounded-2xl border p-4 sm:p-5 mb-6" style={cardStyle}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3"><div><h2 className="font-semibold flex items-center gap-2"><CalendarDays size={17} style={accentStyle}/>Upcoming delivery checkpoint</h2><p className="text-xs mt-1" style={mutedTextStyle}>Sprint deadline and remaining work</p></div><button onClick={() => openInWorkspace('sprints')} className="text-xs font-medium" style={accentStyle}>Open sprint board <ArrowRight size={12} className="inline"/></button></div>
        {projectSprints.find(sp => sp.status === 'active') ? (() => { const sprint = projectSprints.find(sp => sp.status === 'active')!; const remaining = projectStories.filter(st => sprint.storyIds.includes(st.id) && st.status !== 'done').length; return <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><div className="rounded-xl p-3" style={{backgroundColor:theme.bgPanel}}><p className="text-xs" style={mutedTextStyle}>Active sprint</p><p className="text-sm font-semibold mt-1">{sprint.name}</p></div><div className="rounded-xl p-3" style={{backgroundColor:theme.bgPanel}}><p className="text-xs" style={mutedTextStyle}>Target date</p><p className="text-sm font-semibold mt-1">{formatDisplayDate(sprint.endDate)}</p></div><div className="rounded-xl p-3" style={{backgroundColor:theme.bgPanel}}><p className="text-xs" style={mutedTextStyle}>Stories remaining</p><p className="text-sm font-semibold mt-1">{remaining}</p></div></div>; })() : <p className="text-sm" style={mutedTextStyle}>No active sprint. Create a sprint to track your next delivery checkpoint.</p>}
      </section>

      {/* Delivery snapshot */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Project health', value: `${projectHealth.score}%`, detail: `${projectHealth.riskLevel} risk`, icon: Activity, tone: projectHealth.riskLevel === 'high' ? theme.dangerRed : projectHealth.riskLevel === 'medium' ? theme.warningYellow : theme.successGreen },
          { label: 'Requirements to review', value: pendingRequirements.length, detail: 'Draft or review status', icon: ClipboardList, tone: theme.accent },
          { label: 'Stories completed', value: `${scopedStories.filter(st => st.status === 'done').length}/${scopedStories.length}`, detail: 'Across selected scope', icon: CheckCircle2, tone: theme.successGreen },
          { label: 'High priority open', value: scopedStories.filter(st => st.priority === 'high' && st.status !== 'done').length, detail: 'Needs attention', icon: Flag, tone: theme.warningYellow },
        ].map(metric => <div key={metric.label} className="rounded-xl border p-4 flex items-start justify-between gap-3" style={cardStyle}><div className="min-w-0"><p className="text-xs font-medium" style={mutedTextStyle}>{metric.label}</p><p className="text-2xl font-bold mt-1 tabular-nums">{metric.value}</p><p className="text-[11px] mt-1 capitalize" style={mutedTextStyle}>{metric.detail}</p></div><span className="p-2 rounded-lg" style={{backgroundColor:`${metric.tone}18`,color:metric.tone}}><metric.icon size={17}/></span></div>)}
      </section>

      {/* Today's focus and first-run guidance */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {dashboardWidgets.focus && <section className="rounded-2xl border p-5 xl:col-span-2" style={cardStyle}>
          <div className="flex items-center justify-between mb-3"><div><h2 className="font-semibold flex items-center gap-2"><Target size={17} style={accentStyle} />Today's Focus</h2><p className="text-xs mt-1" style={mutedTextStyle}>A short list of actions to keep delivery moving</p></div><button onClick={() => setDashboardWidgets(v => ({ ...v, focus: false }))} className="p-1.5 rounded-lg" style={mutedTextStyle} aria-label="Hide today's focus"><X size={14}/></button></div>
          <div className="grid sm:grid-cols-3 gap-3">
            {[{label:'Review requirements',count:pendingRequirements.length,view:'requirements',desc:'Drafts and reviews'},{label:'Assign priority stories',count:unassignedHighPriority.length,view:'backlog',desc:'High priority without owners'},{label:'Finish sprint work',count:activeSprintStories.filter(st => st.status !== 'done').length,view:'sprints',desc:'Stories remaining'}].map(item => <button key={item.view} onClick={() => item.view === 'projects' ? setActiveView('projects') : openInWorkspace(item.view)} className="rounded-xl border p-3 text-left hover:shadow-sm transition" style={{borderColor:theme.borderMain,backgroundColor:theme.bgPanel}}><div className="text-2xl font-bold">{item.count}</div><div className="text-sm font-medium mt-1">{item.label}</div><div className="text-xs mt-1" style={mutedTextStyle}>{item.desc}</div></button>)}
          </div>
        </section>}
        {dashboardWidgets.onboarding && showOnboarding && <section className="rounded-2xl border p-5" style={cardStyle}>
          <div className="flex items-center justify-between mb-3"><h2 className="font-semibold flex items-center gap-2"><Rocket size={16} style={accentStyle}/>Getting started</h2><button onClick={() => setShowOnboarding(false)} className="p-1" style={mutedTextStyle} aria-label="Dismiss onboarding"><X size={14}/></button></div>
          <p className="text-xs mb-3" style={mutedTextStyle}>Explore the core Smart PM workflow.</p>
          <div className="space-y-2">{[{label:'Create a project',done:projects.length>0,view:'projects'},{label:'Define requirements',done:requirements.length>0,view:'requirements'},{label:'Plan a sprint',done:sprints.length>0,view:'sprints'},{label:'Generate documentation',done:documents.length>0,view:'documents'}].map(step=><button key={step.label} onClick={()=>step.view === 'projects' ? setActiveView('projects') : openInWorkspace(step.view)} className="w-full flex items-center gap-2 text-left text-xs"><span className={`w-4 h-4 rounded-full border flex items-center justify-center ${step.done?'text-white':''}`} style={step.done?{backgroundColor:theme.successGreen,borderColor:theme.successGreen}:{borderColor:theme.borderMain}}>{step.done&&<Check size={10}/>}</span><span className={step.done?'line-through opacity-60':''}>{step.label}</span><ChevronRight size={12} className="ml-auto" style={dimTextStyle}/></button>)}</div>
        </section>}
      </div>
      {dashboardWidgets.recentProjects && projects.length > 0 && <section className="rounded-2xl border p-5 mb-6" style={cardStyle}>
        <div className="flex items-center justify-between mb-3"><div><h2 className="font-semibold">Recent Projects</h2><p className="text-xs mt-1" style={mutedTextStyle}>Continue where you left off</p></div><button onClick={() => setActiveView('projects')} className="text-xs font-medium" style={accentStyle}>View all</button></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">{[...projects].sort((a,b)=>new Date(b.updatedAt).getTime()-new Date(a.updatedAt).getTime()).slice(0,4).map(project=><button key={project.id} onClick={()=>{setActiveProjectId(project.id);setWorkspaceTab('overview');setActiveView('workspace');}} className="rounded-xl border p-3 text-left hover:shadow-sm transition" style={{borderColor:theme.borderMain}}><div className="flex items-center gap-2 mb-2"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor:project.color}}/><span className="text-sm font-medium truncate">{project.name}</span></div><div className="h-1.5 rounded-full overflow-hidden mb-2" style={{backgroundColor:theme.borderMain}}><div className="h-full rounded-full" style={{width:`${project.progress}%`,backgroundColor:project.color}}/></div><div className="flex justify-between text-[11px]" style={mutedTextStyle}><span className="capitalize">{project.status.replace('_',' ')}</span><span>{project.progress}%</span></div></button>)}</div>
      </section>}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        <section className="spm-health-center rounded-2xl border p-5 xl:col-span-2" style={cardStyle}>
          <div className="flex items-center justify-between mb-4"><div><h2 className="font-semibold flex items-center gap-2"><Activity size={16} style={accentStyle}/>Project health center</h2><p className="text-xs mt-1" style={mutedTextStyle}>Delivery signals for the selected project</p></div><button onClick={() => openInWorkspace('analytics')} className="text-xs font-medium" style={accentStyle}>View analytics <ArrowUpRight size={12} className="inline"/></button></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><div className="flex justify-between text-xs mb-2"><span style={mutedTextStyle}>Story completion</span><strong>{Math.round(projectHealth.completion)}%</strong></div><div className="h-2 rounded-full overflow-hidden" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full" style={{width:`${projectHealth.completion}%`,backgroundColor:theme.successGreen}}/></div><p className="text-[11px] mt-2" style={mutedTextStyle}>{scopedStories.filter(st=>st.status==='done').length} of {scopedStories.length} stories completed</p></div>
            <div className="space-y-2"><div className="flex justify-between text-xs"><span style={mutedTextStyle}>Active sprint</span><strong>{activeSprint ? activeSprint.name : 'No active sprint'}</strong></div><div className="flex justify-between text-xs"><span style={mutedTextStyle}>Time remaining</span><strong>{activeSprint ? `${sprintDaysLeft} days` : '—'}</strong></div><div className="flex justify-between text-xs"><span style={mutedTextStyle}>Risk level</span><span className="font-semibold capitalize" style={{color:projectHealth.riskLevel==='high'?theme.dangerRed:projectHealth.riskLevel==='medium'?theme.warningYellow:theme.successGreen}}>{projectHealth.riskLevel}</span></div></div>
          </div>
        </section>
        <section className="rounded-2xl border p-5" style={cardStyle}>
          <div className="flex items-center justify-between mb-3"><div><h2 className="font-semibold">Recent activity</h2><p className="text-xs mt-1" style={mutedTextStyle}>Latest workspace changes</p></div><History size={16} style={dimTextStyle}/></div>
          <div className="space-y-3">{recentActivity.length ? recentActivity.map((item,i)=><div key={`${item.text}-${i}`} className="flex items-start gap-2.5"><span className="p-1.5 rounded-lg" style={{backgroundColor:`${item.color}18`,color:item.color}}><item.icon size={13}/></span><div className="min-w-0"><p className="text-xs leading-5">{item.text}</p><p className="text-[10px]" style={dimTextStyle}>{item.time}</p></div></div>) : <p className="text-xs py-4 text-center" style={mutedTextStyle}>Activity will appear here as work progresses.</p>}</div>
        </section>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-12 text-center" style={cardStyle}>
          <FolderKanban size={48} style={dimTextStyle} className="mb-4 mx-auto" />
          <h3 className="text-lg font-semibold mb-2">No projects</h3>
          <p className="text-sm mb-4" style={mutedTextStyle}>Create your first project.</p>
          <button onClick={() => setIsNewProjectModalOpen(true)} className="px-5 py-2.5 rounded-xl text-white font-medium" style={{ backgroundColor: theme.accent }}>Create Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div onClick={() => setActiveView('projects')} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition group" style={cardStyle}>
            <div className="flex items-center justify-between mb-2"><div className="p-2 rounded-xl" style={{ backgroundColor: `${theme.accent}20` }}><FolderKanban size={20} style={accentStyle} /></div><ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100" style={accentStyle} /></div>
            <div className="text-3xl font-bold mb-1">{scopedProjects.filter(p => p.status === 'active').length}</div>
            <div className="text-sm font-medium mb-1" style={mutedTextStyle}>Active Projects</div>
            <div className="text-xs flex items-center gap-1" style={{ color: theme.successGreen }}><TrendingUp size={12} />{scopedProjects.length} total</div>
          </div>
          <div onClick={() => openInWorkspace('sprints')} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition group" style={cardStyle}>
            <div className="flex items-center justify-between mb-2"><div className="p-2 rounded-xl" style={{ backgroundColor: `${theme.warningYellow}20` }}><Zap size={20} style={{ color: theme.warningYellow }} /></div><ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100" style={{ color: theme.warningYellow }} /></div>
            <div className="text-3xl font-bold mb-1">{scopedSprints.filter(s => s.status === 'active').length}</div>
            <div className="text-sm font-medium mb-1" style={mutedTextStyle}>Active Sprints</div>
            <div className="text-xs flex items-center gap-1" style={mutedTextStyle}><Clock size={12} />{sprintDaysLeft} days remaining</div>
          </div>
          <div onClick={() => openInWorkspace('backlog')} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition group" style={cardStyle}>
            <div className="flex items-center justify-between mb-2"><div className="p-2 rounded-xl" style={{ backgroundColor: `${theme.dangerRed}20` }}><ClipboardList size={20} style={{ color: theme.dangerRed }} /></div><ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100" style={{ color: theme.dangerRed }} /></div>
            <div className="text-3xl font-bold mb-1">{scopedStories.filter(s => s.status !== 'done').length}</div>
            <div className="text-sm font-medium mb-1" style={mutedTextStyle}>Pending Stories</div>
            <div className="text-xs flex items-center gap-1" style={{ color: theme.dangerRed }}><AlertCircle size={12} />{unassignedHighPriority.length} unassigned</div>
          </div>
          <div onClick={() => openInWorkspace('analytics')} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition group" style={cardStyle}>
            <div className="flex items-center justify-between mb-2"><div className="p-2 rounded-xl" style={{ backgroundColor: `${theme.successGreen}20` }}><CheckCircle2 size={20} style={{ color: theme.successGreen }} /></div><ArrowUpRight size={16} className="opacity-0 group-hover:opacity-100" style={{ color: theme.successGreen }} /></div>
            <div className="text-3xl font-bold mb-1">{scopedStories.filter(s => s.status === 'done').length}</div>
            <div className="text-sm font-medium mb-1" style={mutedTextStyle}>Completed</div>
            <div className="text-xs flex items-center gap-1" style={{ color: theme.successGreen }}><TrendingUp size={12} />On track</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2"><Rocket size={18} style={accentStyle} />Active Sprint</h2>
              <button onClick={() => openInWorkspace('sprints')} className="text-sm font-medium flex items-center gap-1" style={accentStyle}>Open Board <ArrowRight size={14} /></button>
            </div>
            {activeSprint ? (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div><h3 className="font-semibold">{activeSprint.name}</h3><p className="text-xs mt-0.5" style={mutedTextStyle}>{activeSprint.goal}</p></div>
                  <div className="text-right"><div className="text-sm font-bold">{sprintDone} / {sprintTotal} Stories</div><div className="text-xs flex items-center justify-end gap-1" style={{ color: sprintDaysLeft <= 3 ? theme.dangerRed : theme.textMuted }}><Timer size={12} />{sprintDaysLeft} days left</div></div>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden flex mb-4" style={{ backgroundColor: theme.borderMain }}>
                  <div className="h-full" style={{ width: `${(activeSprintStories.filter(s => s.status === 'done').length / sprintTotal) * 100}%`, backgroundColor: theme.successGreen }} />
                  <div className="h-full" style={{ width: `${(activeSprintStories.filter(s => s.status === 'review').length / sprintTotal) * 100}%`, backgroundColor: '#a855f7' }} />
                  <div className="h-full" style={{ width: `${(activeSprintStories.filter(s => s.status === 'in_progress').length / sprintTotal) * 100}%`, backgroundColor: '#f97316' }} />
                  <div className="h-full" style={{ width: `${(activeSprintStories.filter(s => s.status === 'todo').length / sprintTotal) * 100}%`, backgroundColor: '#3b82f6' }} />
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {kanbanColumns.map(col => (
                    <div key={col.id} className="p-2 rounded-lg text-center" style={{ backgroundColor: theme.bgHover }}>
                      <div className="text-xs font-medium mb-1" style={mutedTextStyle}>{col.label}</div>
                      <div className="text-sm font-bold" style={{ color: col.color }}>{activeSprintStories.filter(s => s.status === col.id).length}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-6"><p className="text-sm mb-4 px-3" style={mutedTextStyle}>No active sprint.</p><button onClick={() => setIsNewSprintModalOpen(true)} className="px-4 py-2 rounded-xl text-sm text-white" style={{ backgroundColor: theme.accent }}>Create Sprint</button></div>
            )}
          </div>

          <div className="rounded-2xl border p-5" style={cardStyle}>
            <h2 className="text-lg font-semibold flex items-center gap-2 mb-4"><Brain size={18} style={accentStyle} />AI Project Health</h2>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="relative w-28 h-28 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={theme.borderMain} strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={projectHealth.riskLevel === 'high' ? theme.dangerRed : projectHealth.riskLevel === 'medium' ? theme.warningYellow : theme.successGreen} strokeWidth="3" strokeDasharray={`${projectHealth.score}, 100`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold">{projectHealth.score}</span>
                  <span className="text-[10px] uppercase font-bold" style={mutedTextStyle}>Score</span>
                </div>
              </div>
              <div className="flex-1 w-full grid grid-cols-2 gap-4">
                <div><div className="text-xs mb-1" style={mutedTextStyle}>Overall Risk</div><div className="font-semibold capitalize flex items-center gap-1.5" style={{ color: projectHealth.riskLevel === 'high' ? theme.dangerRed : projectHealth.riskLevel === 'medium' ? theme.warningYellow : theme.successGreen }}><div className="w-2 h-2 rounded-full" style={{ backgroundColor: 'currentColor' }} />{projectHealth.riskLevel}</div></div>
                <div><div className="text-xs mb-1" style={mutedTextStyle}>Completion</div><div className="font-semibold">{Math.round(projectHealth.completion)}%</div></div>
                <div><div className="text-xs mb-1" style={mutedTextStyle}>High Priority Remaining</div><div className="font-semibold" style={{ color: projectHealth.highPriorityRemaining > 0 ? theme.dangerRed : theme.successGreen }}>{projectHealth.highPriorityRemaining}</div></div>
                <div><div className="text-xs mb-1" style={mutedTextStyle}>In Progress</div><div className="font-semibold">{scopedStories.filter(s => s.status === 'in_progress').length}</div></div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border p-5" style={cardStyle}>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><AlertTriangle size={16} style={{ color: theme.warningYellow }} />Needs Attention</h3>
            <div className="space-y-3">
              {unassignedHighPriority.length > 0 && <div className="p-3 rounded-xl border-l-2 cursor-pointer" style={{ backgroundColor: `${theme.dangerRed}08`, borderColor: theme.dangerRed }} onClick={() => openInWorkspace('backlog')}><div className="text-sm font-medium" style={{ color: theme.dangerRed }}>{unassignedHighPriority.length} Unassigned High Priority</div><div className="text-xs mt-0.5" style={mutedTextStyle}>Assign to avoid delays.</div></div>}
              {pendingRequirements.length > 0 && <div className="p-3 rounded-xl border-l-2 cursor-pointer" style={{ backgroundColor: `${theme.warningYellow}08`, borderColor: theme.warningYellow }} onClick={() => openInWorkspace('requirements')}><div className="text-sm font-medium" style={{ color: theme.warningYellow }}>{pendingRequirements.length} Requirements Pending</div><div className="text-xs mt-0.5" style={mutedTextStyle}>Approve to unblock.</div></div>}
              {unassignedHighPriority.length === 0 && pendingRequirements.length === 0 && <div className="text-sm text-center py-4" style={mutedTextStyle}>No blockers!</div>}
            </div>
          </div>

          <div className="rounded-2xl border p-5" style={cardStyle}>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Activity size={16} style={accentStyle} />Recent Activity</h3>
            <div className="space-y-4">
              {recentActivity.map((act, i) => (
                <div key={i} className="flex gap-3">
                  <div className="p-1.5 rounded-lg h-fit mt-0.5" style={{ backgroundColor: `${act.color}15` }}><act.icon size={14} style={{ color: act.color }} /></div>
                  <div><div className="text-sm">{act.text}</div><div className="text-xs mt-0.5" style={dimTextStyle}>{act.time}</div></div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border p-5" style={cardStyle}>
            <h3 className="font-semibold mb-4 flex items-center gap-2"><CalendarDays size={16} style={accentStyle} />Upcoming Deadlines</h3>
            <div className="space-y-3">
              {activeSprint && <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: theme.bgHover }}><div><div className="text-sm font-medium">{activeSprint.name}</div><div className="text-xs" style={mutedTextStyle}>Sprint End</div></div><span className="text-xs px-2 py-1 rounded-lg font-medium" style={{ backgroundColor: `${theme.warningYellow}20`, color: theme.warningYellow }}>{sprintDaysLeft}d</span></div>}
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: theme.bgHover }}><div><div className="text-sm font-medium">Project Milestone</div><div className="text-xs" style={mutedTextStyle}>Q3 Release</div></div><span className="text-xs px-2 py-1 rounded-lg font-medium" style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}>14d</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: PROJECTS
  // =========================================================
  const renderProjects = () => (
    <div className="spm-page-content flex-1 min-h-0 overflow-y-auto p-3 sm:p-6">
      <div className="spm-page-header flex flex-wrap items-center justify-between gap-3 mb-6">
        <div><h1 className="text-2xl font-bold mb-1">Projects</h1><p style={mutedTextStyle}>Manage all your projects</p></div>
        <button onClick={() => setIsNewProjectModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium" style={{ backgroundColor: theme.accent }}><Plus size={18} />New Project</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(project => (
          <div key={project.id} onClick={() => { setActiveProjectId(project.id); setWorkspaceTab('overview'); setActiveView('workspace'); }} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition" style={{ ...cardStyle, ...(activeProjectId === project.id ? { borderColor: theme.accent } : {}) }}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold" style={{ backgroundColor: project.color }}>{project.name.charAt(0)}</div>
              <button className="p-1.5 rounded-lg" style={mutedTextStyle} onClick={e => { e.stopPropagation(); handleDeleteProject(project.id); }}><Trash2 size={14} /></button>
            </div>
            <h3 className="font-semibold mb-1">{project.name}</h3>
            <p className="text-sm mb-4 line-clamp-2" style={mutedTextStyle}>{project.description}</p>
            <div className="flex flex-wrap gap-1.5 mb-4">{project.techStack.slice(0, 3).map(t => <span key={t} className="text-xs px-2 py-1 rounded-lg" style={{ backgroundColor: theme.bgHover, color: theme.textSecondary }}>{t}</span>)}</div>
            <div className="flex items-center justify-between mb-3"><div className="flex items-center gap-2"><Users size={14} style={dimTextStyle} /><span className="text-xs" style={dimTextStyle}>{project.members} members</span></div><span className="text-sm font-bold" style={{ color: project.color }}>{project.progress}%</span></div>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.borderMain }}><div className="h-full rounded-full" style={{ width: `${project.progress}%`, backgroundColor: project.color }} /></div>
          </div>
        ))}
      </div>
    </div>
  );

  // =========================================================
  // RENDER: ASSISTANT
  // =========================================================
  const renderAssistant = () => (
    <div className="spm-assistant relative flex-1 flex min-h-0 min-w-0 overflow-hidden" style={{ backgroundColor: theme.bgMain }}>
      {isMobileChatListOpen && <button aria-label="Close chat history" onClick={() => setIsMobileChatListOpen(false)} className="md:hidden fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[2px]" />}
      <div className={`border-r flex-shrink-0 flex-col transition-all duration-300 overflow-hidden
        ${isChatSidebarOpen ? 'hidden md:flex md:w-72' : 'hidden md:flex md:w-0'}
        ${isMobileChatListOpen ? '!flex fixed inset-y-0 left-0 z-50 w-[min(88vw,340px)] shadow-2xl rounded-r-2xl' : 'hidden md:flex'}`}
        style={{ ...panelStyle, backgroundColor: theme.bgPanel, maxHeight: '100dvh' }}>
        <div className="p-3 border-b space-y-2" style={borderStyle}>
          <button onClick={handleNewChat} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-white font-medium" style={{ backgroundColor: theme.accent }}><Plus size={16} />New Chat</button>
          <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={dimTextStyle} /><input type="text" placeholder="Search chats..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-8 pr-3 py-2 rounded-lg border text-sm outline-none" style={inputStyle} /></div>
          <div className="flex gap-1">
            {(['active', 'archived'] as const).map(f => <button key={f} onClick={() => setChatFilter(f)} className="flex-1 py-1.5 text-xs font-medium rounded-lg capitalize" style={{ backgroundColor: chatFilter === f ? theme.accent : theme.bgHover, color: chatFilter === f ? '#fff' : theme.textMuted }}>{f}</button>)}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setIsMultiSelectMode(!isMultiSelectMode)} className="flex-1 py-1 text-xs rounded-lg font-medium" style={{ backgroundColor: isMultiSelectMode ? theme.accent : theme.bgHover, color: isMultiSelectMode ? '#fff' : theme.textMuted }}>{isMultiSelectMode ? 'Cancel' : 'Select'}</button>
          </div>
          {isMultiSelectMode && selectedChatIds.length > 0 && (
            <div className="flex items-center gap-1">
              <button onClick={handleBulkArchive} className="flex-1 py-1 text-xs rounded-lg" style={{ backgroundColor: theme.bgHover }}>Archive</button>
              <button onClick={handleBulkPin} className="flex-1 py-1 text-xs rounded-lg" style={{ backgroundColor: theme.bgHover }}>Pin</button>
              <button onClick={handleBulkDelete} className="flex-1 py-1 text-xs rounded-lg text-white" style={{ backgroundColor: theme.dangerRed }}>Delete</button>
            </div>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {filteredChats.length === 0 && <p className="text-xs text-center py-8" style={mutedTextStyle}>No chats</p>}
          {filteredChats.map(chat => (
            <div key={chat.id} onClick={() => handleSelectChat(chat.id)} onContextMenu={e => openContextMenu(e, chat.id)} className="group flex items-start gap-2 p-2.5 rounded-lg cursor-pointer" style={{ backgroundColor: activeChatId === chat.id ? theme.bgActive : 'transparent' }}>
              {isMultiSelectMode && <input type="checkbox" checked={selectedChatIds.includes(chat.id)} onChange={() => toggleChatSelection(chat.id)} className="mt-1" />}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">{pinnedChatIds.includes(chat.id) && <Pin size={10} style={accentStyle} />}<span className="text-sm font-medium truncate">{chat.title}</span></div>
                <div className="text-xs mt-0.5" style={dimTextStyle}>{chat.messageCount} messages</div>
              </div>
              <button onClick={e => openContextMenu(e, chat.id)} className="opacity-0 group-hover:opacity-100 p-0.5 rounded" style={mutedTextStyle}><MoreVertical size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-b flex-shrink-0" style={borderStyle}>
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={() => setIsMobileChatListOpen(true)} className="md:hidden p-2.5 rounded-xl flex-shrink-0 border" style={{ ...mutedTextStyle, borderColor: theme.borderMain, backgroundColor: theme.bgPanel }} aria-label="Open chat history"><PanelLeft size={18} /></button>
            <button onClick={() => setIsChatSidebarOpen(!isChatSidebarOpen)} className="hidden md:inline-flex p-2 rounded-xl" style={mutedTextStyle} aria-label="Toggle chat history"><PanelLeft size={16} /></button>
            <div className="min-w-0"><h3 className="font-semibold text-sm sm:text-base truncate max-w-[48vw] sm:max-w-none">{activeChatId ? chats.find(c => c.id === activeChatId)?.title : 'New Chat'}</h3>{activeProject && <p className="text-[11px] sm:text-xs truncate mt-0.5" style={dimTextStyle}>{activeProject.name}</p>}</div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium" style={{backgroundColor:`${AI_AGENTS.find(a=>a.id===activeAgent)?.color}15`,color:AI_AGENTS.find(a=>a.id===activeAgent)?.color}}><span className="w-1.5 h-1.5 rounded-full bg-current"/>{AI_AGENTS.find(a=>a.id===activeAgent)?.label} · Ready</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={handleNewChat} className="p-2 rounded-xl" style={mutedTextStyle} aria-label="New chat"><SquarePen size={16} /></button>
            {activeChatId && <button onClick={() => handleDeleteChat(activeChatId)} className="p-2 rounded-xl" style={{ color: theme.dangerRed }} aria-label="Delete chat"><Trash2 size={16} /></button>}
          </div>
        </div>

        <div className="spm-assistant-context flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 border-b" style={{ ...borderStyle, backgroundColor: theme.bgPanel }}>
          <div className="flex min-w-0 items-center gap-2 text-xs" style={mutedTextStyle}>
            <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${theme.accent}14`, color: theme.accent }}><Brain size={13}/></span>
            <span className="truncate">{activeProject ? `Project context · ${activeProject.name}` : 'General assistance · No project selected'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setInputText(activeProject ? `Review ${activeProject.name}: summarize its current progress, open work, risks, and recommended next actions.` : 'Help me plan a software product from idea validation through delivery.')} className="rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors" style={{ borderColor: theme.borderMain, color: theme.textSecondary, backgroundColor: theme.bgMain }}>Project review</button>
            <button onClick={() => setInputText(activeProject ? `Create actionable tasks from the current requirements for ${activeProject.name}. Include priorities and acceptance criteria.` : 'Help me turn a product idea into actionable requirements and user stories.')} className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}>Create tasks</button>
          </div>
        </div>

        <div className="px-3 sm:px-4 py-2 border-b flex items-center gap-1.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ ...borderStyle, backgroundColor: theme.bgPanel }}>
          {AI_AGENTS.map(a => (
            <button key={a.id} onClick={() => setActiveAgent(a.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs whitespace-nowrap flex-shrink-0 border transition-colors" style={activeAgent === a.id ? { backgroundColor: `${a.color}16`, color: a.color, borderColor: `${a.color}55`, fontWeight: 600 } : { color: theme.textMuted, borderColor: theme.borderMain, backgroundColor: theme.bgMain }}>
              <a.icon size={12} />{a.label}
            </button>
          ))}
        </div>

        <div className="spm-assistant-messages flex-1 min-h-0 overflow-y-auto px-3 py-3 sm:p-6 scroll-smooth">
          {activeMessages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center py-7 sm:py-10 text-center max-w-3xl mx-auto">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[1.25rem] flex items-center justify-center mb-5 shadow-sm" style={{ background: `linear-gradient(145deg, ${theme.accent}24, ${theme.accent}08)`, border: `1px solid ${theme.accent}30` }}><Sparkles size={28} style={accentStyle} /></div>
              <h2 className="text-[1.45rem] sm:text-2xl font-semibold tracking-tight mb-2 px-2">What are we building today?</h2>
              <p className="text-sm mb-5 px-3 max-w-md" style={mutedTextStyle}>{activeProject ? `Working on: ${activeProject.name}` : 'Choose a quick action or type your request'}</p>
              <div className="w-full flex items-center justify-between mb-3 px-1"><p className="text-xs font-semibold tracking-wide" style={mutedTextStyle}>Get started with a task</p><span className="text-[10px]" style={dimTextStyle}>SMART PM</span></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 max-w-3xl w-full px-0.5">
                {[
                  { icon: FileText, label: 'Generate PRD', color: '#22c55e', prompt: 'Generate a PRD for the current project' },
                  { icon: Users, label: 'User Stories', color: '#a855f7', prompt: 'Generate user stories for the current project' },
                  { icon: Kanban, label: 'Plan Sprint', color: '#f97316', prompt: 'Help me plan the next sprint' },
                  { icon: ClipboardList, label: 'Analyze Reqs', color: '#eab308', prompt: 'Analyze the current requirements' },
                  { icon: Code2, label: 'Design API', color: '#06b6d4', prompt: 'Design the API for this project' },
                  { icon: Eye, label: 'Review Project', color: '#ec4899', prompt: 'Review the current project status' },
                  { icon: BookOpen, label: 'Documentation', color: '#14b8a6', prompt: 'Generate project documentation' },
                  { icon: AlertTriangle, label: 'Risk Analysis', color: '#ef4444', prompt: 'Analyze project risks' },
                ].map((action, i) => (
                  <button key={i} onClick={() => setInputText(action.prompt)} className="flex min-w-0 flex-row items-center text-left gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border hover:shadow-md active:scale-[0.99] transition-all min-h-[58px] sm:min-h-[118px]" style={cardStyle}>
                    <div className="p-2.5 rounded-xl flex-shrink-0" style={{ backgroundColor: `${action.color}18` }}><action.icon size={19} style={{ color: action.color }} /></div>
                    <span className="flex-1 text-sm sm:text-sm font-medium leading-snug">{action.label}</span><ChevronRight size={15} className="sm:hidden flex-shrink-0" style={dimTextStyle} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl mx-auto space-y-4 sm:space-y-6 pb-2">
              {activeMessages.map(message => (
                <div key={message.id} className={`flex gap-2.5 sm:gap-3 min-w-0 ${message.role === 'user' ? 'justify-end' : ''}`} >
                  {message.role === 'assistant' && (() => { const agent = AI_AGENTS.find(a => a.id === (message.agent ?? 'pm'))!; return <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: agent.color }}><agent.icon size={16} /></div>; })()}
                  <div className={`min-w-0 max-w-[calc(100%-2.5rem)] sm:max-w-[82%] rounded-2xl p-3.5 sm:p-4 ${message.role === 'user' ? 'text-white rounded-br-md' : 'rounded-tl-md border'}`}  style={message.role === 'user' ? { backgroundColor: theme.accent } : cardStyle}>
                    {message.role === 'assistant' ? <MarkdownRenderer content={message.content} theme={theme} /> : <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t" style={borderStyle}>
                        {message.attachments.map((att, i) => (<div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs" style={{ backgroundColor: theme.bgHover }}><FileText size={11} style={dimTextStyle} /><span className="truncate max-w-[140px]">{att.name}</span></div>))}
                      </div>
                    )}
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-1 mt-3 pt-3 border-t flex-wrap" style={borderStyle}>
                        <button className="p-1.5 rounded-lg" style={mutedTextStyle} onClick={() => { navigator.clipboard.writeText(message.content); showToast('success', 'Copied'); }}><Copy size={14} /></button>
                        <button className="p-1.5 rounded-lg" style={{ color: message.feedback === 'up' ? theme.successGreen : theme.textMuted }} onClick={() => handleFeedback(message.chatId, message.id, 'up')}><ThumbsUp size={14} /></button>
                        <button className="p-1.5 rounded-lg" style={{ color: message.feedback === 'down' ? theme.dangerRed : theme.textMuted }} onClick={() => handleFeedback(message.chatId, message.id, 'down')}><ThumbsDown size={14} /></button>
                        <button className="p-1.5 rounded-lg" style={mutedTextStyle} onClick={() => handleRegenerate(message.chatId, message.id)}><RotateCcw size={14} /></button>
                        <div className="flex-1" />
                        <button onClick={() => handleImportAIStories(parseStoriesFromMarkdown(message.content))} className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1" style={{ backgroundColor: `${theme.accent}15`, color: theme.accent }}><Kanban size={11} />Import Stories</button>
                        <button onClick={() => addAIAsRequirement(message.content)} className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1" style={{ backgroundColor: `${theme.successGreen}15`, color: theme.successGreen }}><ClipboardList size={11} />To Requirement</button>
                      </div>
                    )}
                  </div>
                  {message.role === 'user' && <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: theme.bgHover }}><User size={16} style={mutedTextStyle} /></div>}
                </div>
              ))}
              {isGenerating && (<div className="flex gap-3"><div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: theme.accent }}><Sparkles size={16} color="#fff" /></div><div className="rounded-2xl p-4" style={cardStyle}><div className="flex items-center gap-2"><Spinner color={theme.accent} size={16} /><span className="text-sm" style={mutedTextStyle}>Generating...</span></div></div></div>)}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="spm-assistant-composer border-t px-3 pt-2.5 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex-shrink-0" style={{ ...borderStyle, backgroundColor: theme.bgMain }}>
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-col border rounded-[1.4rem] overflow-hidden shadow-sm" style={{ ...inputStyle, backgroundColor: theme.bgPanel, borderColor: theme.borderMain }} onDragOver={e => e.preventDefault()} onDrop={handleDrop}>
              {selectedFiles.length > 0 && (<div className="flex flex-wrap gap-2 p-3 border-b" style={borderStyle}>{selectedFiles.map((file, i) => (<div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg border max-w-[200px]" style={{ backgroundColor: theme.bgHover, borderColor: theme.borderMain }}><FileText size={16} style={dimTextStyle} /><span className="text-xs truncate">{file.name}</span><button onClick={() => handleRemoveFile(i)} className="p-0.5 rounded-full" style={mutedTextStyle}><X size={12} /></button></div>))}</div>)}
              <div className="flex items-end gap-1.5 sm:gap-2 p-1.5 sm:p-2.5">
                <button onClick={() => fileInputRef.current?.click()} className="p-2.5 rounded-xl flex-shrink-0 hover:bg-black/5" style={mutedTextStyle} aria-label="Attach file"><Paperclip size={20} /></button>
                <textarea ref={textareaRef} rows={1} placeholder={isListening ? 'Listening...' : 'Message Smart PM...'} value={inputText}
                  onChange={e => { setInputText(e.target.value); if (textareaRef.current) { textareaRef.current.style.height = 'auto'; textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 128) + 'px'; } }}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                  className="flex-1 min-w-0 bg-transparent outline-none px-1.5 sm:px-2 py-2.5 resize-none max-h-32 placeholder-current opacity-80 text-sm" style={{ fontSize: '0.95em' }} />
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={toggleListening} className={`p-2.5 rounded-xl ${isListening ? 'bg-red-500 text-white animate-pulse' : ''}`}  style={isListening ? {} : mutedTextStyle}><Mic size={20} /></button>
                  <button onClick={handleSendMessage} disabled={!inputText.trim() && selectedFiles.length === 0} className="p-2.5 rounded-xl text-white disabled:opacity-30 shadow-sm" style={{ backgroundColor: theme.accent }}><Send size={20} /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: REQUIREMENTS
  // =========================================================
  const renderRequirements = () => {
    const filtered = projectRequirements.filter(r => {
      const ms = r.title.toLowerCase().includes(reqSearch.toLowerCase()) || r.description.toLowerCase().includes(reqSearch.toLowerCase());
      const mt = reqTypeFilter === 'all' || r.type === reqTypeFilter;
      const mst = reqStatusFilter === 'all' || r.status === reqStatusFilter;
      const mp = reqPriorityFilter === 'all' || r.priority === reqPriorityFilter;
      return ms && mt && mst && mp;
    });
    const totalApproved = projectRequirements.filter(r => r.status === 'approved' || r.status === 'implemented').length;
    const pending = projectRequirements.filter(r => r.status === 'draft' || r.status === 'review').length;

    return (
      <div className="spm-page-content flex-1 overflow-y-auto p-3 sm:p-6">
        <div className="spm-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div><h1 className="text-2xl font-bold mb-1">Requirements</h1><p style={mutedTextStyle}>{projectRequirements.length} total · {totalApproved} approved · {pending} pending in {activeProject?.name}</p></div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setIsAIExtractOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium" style={inputStyle}><Sparkles size={16} style={accentStyle} />AI Extract</button>
            <button onClick={handleExportRequirements} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium" style={inputStyle}><Download size={16} />Export CSV</button>
            <button onClick={openNewRequirement} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium text-sm" style={{ backgroundColor: theme.accent }}><Plus size={18} />Add Requirement</button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Total', value: projectRequirements.length, color: theme.accent },
            { label: 'Functional', value: projectRequirements.filter(r => r.type === 'functional').length, color: '#10b981' },
            { label: 'Non-Functional', value: projectRequirements.filter(r => r.type === 'non-functional').length, color: '#a855f7' },
            { label: 'Approved', value: totalApproved, color: theme.successGreen },
          ].map(s => (<div key={s.label} className="rounded-xl border p-4" style={cardStyle}><div className="text-xs font-medium mb-1" style={mutedTextStyle}>{s.label}</div><div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div></div>))}
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px]"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={dimTextStyle} /><input type="text" placeholder="Search requirements..." value={reqSearch} onChange={e => setReqSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm outline-none" style={inputStyle} /></div>
          <select value={reqTypeFilter} onChange={e => setReqTypeFilter(e.target.value as any)} className="border rounded-xl px-3 py-2 text-sm outline-none" style={inputStyle}>
            <option value="all">All Types</option><option value="functional">Functional</option><option value="non-functional">Non-Functional</option>
          </select>
          <select value={reqStatusFilter} onChange={e => setReqStatusFilter(e.target.value as any)} className="border rounded-xl px-3 py-2 text-sm outline-none" style={inputStyle}>
            <option value="all">All Statuses</option><option value="draft">Draft</option><option value="review">In Review</option><option value="approved">Approved</option><option value="implemented">Implemented</option>
          </select>
          <select value={reqPriorityFilter} onChange={e => setReqPriorityFilter(e.target.value as any)} className="border rounded-xl px-3 py-2 text-sm outline-none" style={inputStyle} aria-label="Filter by priority">
            <option value="all">All Priorities</option><option value="high">High Priority</option><option value="medium">Medium Priority</option><option value="low">Low Priority</option>
          </select>
        </div>

        <div className="rounded-2xl border overflow-x-auto" style={cardStyle}>
          <table className="w-full">
            <thead>
              <tr className="border-b" style={borderStyle}>
                {['ID', 'Requirement', 'Type', 'Priority', 'Status', 'Traceability', ''].map((h, i) => (
                  <th key={i} className={`text-left p-4 text-xs font-semibold uppercase ${i === 6 ? 'text-right' : ''}`} style={mutedTextStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm" style={mutedTextStyle}>No matching requirements.</td></tr>}
              {filtered.map(req => {
                const linkedCount = projectStories.filter(s => s.requirementId === req.id).length;
                const globalIdx = projectRequirements.findIndex(r => r.id === req.id);
                return (
                  <tr key={req.id} className="border-b last:border-0 hover:opacity-95 cursor-pointer" style={borderStyle} onClick={() => setReqDetailOpen(req)}>
                    <td className="p-4 text-xs font-mono font-semibold" style={dimTextStyle}>REQ-{String(globalIdx + 1).padStart(2, '0')}</td>
                    <td className="p-4 max-w-md"><p className="font-medium text-sm">{req.title}</p><p className="text-xs mt-1 line-clamp-2" style={mutedTextStyle}>{req.description}</p></td>
                    <td className="p-4"><span className="text-xs px-2.5 py-1 rounded-lg capitalize" style={{ backgroundColor: req.type === 'functional' ? `${theme.accent}20` : `${theme.textMuted}20`, color: req.type === 'functional' ? theme.accent : theme.textMuted }}>{req.type}</span></td>
                    <td className="p-4"><span className="text-xs px-2.5 py-1 rounded-lg font-medium capitalize" style={{ backgroundColor: req.priority === 'high' ? `${theme.dangerRed}20` : req.priority === 'medium' ? `${theme.warningYellow}20` : `${theme.successGreen}20`, color: req.priority === 'high' ? theme.dangerRed : req.priority === 'medium' ? theme.warningYellow : theme.successGreen }}>{req.priority}</span></td>
                    <td className="p-4" onClick={e => e.stopPropagation()}>
                      <select value={req.status} onChange={e => handleRequirementStatusChange(req.id, e.target.value as Requirement['status'])} className="text-xs px-2.5 py-1 rounded-lg capitalize font-medium outline-none cursor-pointer border" style={{ backgroundColor: req.status === 'approved' ? `${theme.successGreen}15` : req.status === 'implemented' ? `${theme.accent}15` : req.status === 'review' ? `${theme.warningYellow}15` : theme.bgHover, color: req.status === 'approved' ? theme.successGreen : req.status === 'implemented' ? theme.accent : req.status === 'review' ? theme.warningYellow : theme.textMuted, borderColor: 'transparent' }}>
                        <option value="draft">Draft</option><option value="review">Review</option><option value="approved">Approved</option><option value="implemented">Implemented</option>
                      </select>
                    </td>
                    <td className="p-4" onClick={e => e.stopPropagation()}>
                      <button onClick={() => openInWorkspace('backlog')} className="text-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 border" style={inputStyle}><ListChecks size={12} style={accentStyle} /><span>{linkedCount} {linkedCount === 1 ? 'Story' : 'Stories'}</span></button>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                      <button onClick={() => handleConvertReqToStory(req)} title="Convert to Story" className="p-1.5 rounded-lg mr-1" style={{ color: theme.accent }}><PlusCircle size={15} /></button>
                      <button onClick={() => openEditRequirement(req)} title="Edit" className="p-1.5 rounded-lg mr-1" style={mutedTextStyle}><Edit size={15} /></button>
                      <button onClick={() => handleDeleteRequirement(req.id)} title="Delete" className="p-1.5 rounded-lg" style={{ color: theme.dangerRed }}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {reqDetailOpen && (
          <div className="fixed inset-0 z-40 flex justify-end" onClick={() => setReqDetailOpen(null)}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
            <div className="relative w-full max-w-md h-full overflow-y-auto border-l shadow-2xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }} onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 flex items-center justify-between p-4 border-b" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
                <div><p className="text-xs font-mono" style={dimTextStyle}>REQ-{String(projectRequirements.findIndex(r => r.id === reqDetailOpen.id) + 1).padStart(2, '0')}</p><h3 className="font-semibold mt-0.5">{reqDetailOpen.title}</h3></div>
                <button onClick={() => setReqDetailOpen(null)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={16} /></button>
              </div>
              <div className="p-4 space-y-4">
                <div><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Description</p><p className="text-sm leading-relaxed">{reqDetailOpen.description}</p></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Type</p><span className="text-sm capitalize">{reqDetailOpen.type}</span></div>
                  <div><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Priority</p><span className="text-sm capitalize">{reqDetailOpen.priority}</span></div>
                  <div><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Status</p><span className="text-sm capitalize">{reqDetailOpen.status}</span></div>
                  <div><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Created</p><span className="text-sm">{reqDetailOpen.createdAt}</span></div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase mb-2" style={mutedTextStyle}>Linked Stories</p>
                  {projectStories.filter(s => s.requirementId === reqDetailOpen.id).length === 0 ? (
                    <div className="text-xs italic rounded-lg p-3 text-center" style={{ ...mutedTextStyle, backgroundColor: theme.bgHover }}>No stories linked yet.<button onClick={() => { handleConvertReqToStory(reqDetailOpen); setReqDetailOpen(null); }} className="block mx-auto mt-2 px-3 py-1.5 rounded-lg text-xs font-medium text-white" style={{ backgroundColor: theme.accent }}>+ Convert to Story</button></div>
                  ) : (
                    <div className="space-y-1">{projectStories.filter(s => s.requirementId === reqDetailOpen.id).map(s => (<div key={s.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: theme.bgHover }}><CheckCircle2 size={12} style={accentStyle} /><span className="text-xs flex-1 truncate">{s.title}</span><span className="text-xs font-mono" style={dimTextStyle}>{s.storyPoints}pt</span></div>))}</div>
                  )}
                </div>
                <div className="pt-3 border-t flex gap-2" style={borderStyle}>
                  <button onClick={() => { openEditRequirement(reqDetailOpen); setReqDetailOpen(null); }} className="flex-1 py-2 rounded-lg border text-sm font-medium" style={inputStyle}>Edit</button>
                  <button onClick={() => { handleConvertReqToStory(reqDetailOpen); setReqDetailOpen(null); }} className="flex-1 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Convert to Story</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // =========================================================
  // RENDER: BACKLOG
  // =========================================================
  const renderBacklog = () => {
    const priorityWeight = { high: 3, medium: 2, low: 1 } as const;
    const readinessFor = (story: UserStory) => {
      const checks = [!!story.title.trim(), !!story.asA.trim() && !!story.iWant.trim() && !!story.soThat.trim(), story.acceptanceCriteria.filter(x => x.trim()).length > 0, !!story.priority, story.storyPoints > 0];
      return { checks, score: checks.filter(Boolean).length, ready: checks.every(Boolean) };
    };
    const filteredStories = projectStories.filter(story => {
      const q = backlogSearch.trim().toLowerCase();
      const matchesQuery = !q || [story.title, story.id, story.asA, story.iWant, story.soThat, story.assignee || ''].some(value => value.toLowerCase().includes(q));
      return matchesQuery && (backlogPriority === 'all' || story.priority === backlogPriority);
    });
    const rankedStories = [...filteredStories].sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority] || b.storyPoints - a.storyPoints);
    const priorityGroups = [
      { id: 'high' as const, label: 'High Priority', description: 'Critical work to address first', color: theme.dangerRed },
      { id: 'medium' as const, label: 'Medium Priority', description: 'Important work to schedule next', color: theme.warningYellow },
      { id: 'low' as const, label: 'Low Priority', description: 'Lower urgency work for later', color: theme.textMuted },
    ].map(group => ({ ...group, stories: rankedStories.filter(story => story.priority === group.id) }));
    const unassignedCount = projectStories.filter(story => !story.assignee && story.status !== 'done').length;
    const readyCount = projectStories.filter(story => readinessFor(story).ready && story.status !== 'done').length;
    const totalPoints = projectStories.reduce((sum, story) => sum + story.storyPoints, 0);
    const selectedStories = projectStories.filter(story => selectedBacklogIds.includes(story.id));
    const backlogTabs = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'items', label: 'All Items', icon: List },
      { id: 'prioritization', label: 'Prioritization', icon: Flag },
      { id: 'dependencies', label: 'Dependencies', icon: GitBranch },
      { id: 'refinement', label: 'Refinement', icon: Sparkles },
    ] as const;
    const startSprintWithSelection = () => {
      if (!selectedStories.length) return showToast('info', 'Select at least one backlog item');
      const eligible = selectedStories.filter(story => !story.sprintId && story.status !== 'done');
      if (!eligible.length) return showToast('info', 'Selected stories are already assigned or completed');
      setNewSprintForm({ name: '', goal: '', startDate: '', endDate: '', storyIds: eligible.map(story => story.id) });
      setIsNewSprintModalOpen(true);
    };
    const storyCard = (story: UserStory, compact = false) => {
      const readiness = readinessFor(story);
      const linkedRequirement = projectRequirements.find(req => req.id === story.requirementId);
      return <div key={story.id} className={`rounded-xl border ${compact ? 'p-3' : 'p-4'}`} style={cardStyle}>
        <div className="flex items-start gap-3">
          <input aria-label={`Select ${story.title}`} type="checkbox" checked={selectedBacklogIds.includes(story.id)} onChange={e => setSelectedBacklogIds(prev => e.target.checked ? [...prev, story.id] : prev.filter(id => id !== story.id))} className="mt-1 accent-current" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1"><span className="text-[10px] font-mono" style={dimTextStyle}>{story.id.toUpperCase()}</span><span className="text-[10px] px-2 py-0.5 rounded" style={{backgroundColor:story.priority==='high'?`${theme.dangerRed}18`:story.priority==='medium'?`${theme.warningYellow}20`:`${theme.textMuted}18`,color:story.priority==='high'?theme.dangerRed:story.priority==='medium'?theme.warningYellow:theme.textMuted}}>{story.priority} priority</span>{readiness.ready ? <span className="text-[10px] px-2 py-0.5 rounded" style={{backgroundColor:`${theme.successGreen}18`,color:theme.successGreen}}>Ready</span> : <span className="text-[10px] px-2 py-0.5 rounded" style={{backgroundColor:`${theme.warningYellow}18`,color:theme.warningYellow}}>{readiness.score}/5 ready</span>}</div>
            <button onClick={() => openEditStory(story)} className="text-left text-sm font-semibold hover:underline">{story.title}</button>
            {!compact && <p className="text-xs mt-1 line-clamp-2" style={mutedTextStyle}>As a {story.asA}, I want {story.iWant}, so that {story.soThat}.</p>}
            <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px]" style={mutedTextStyle}><span>{story.storyPoints} SP</span><span>·</span><span className="capitalize">{story.status.replace('_',' ')}</span><span>·</span><span>{story.assignee || 'Unassigned'}</span>{linkedRequirement && <><span>·</span><span className="truncate max-w-[150px]">{linkedRequirement.title}</span></>}</div>
          </div>
          <button onClick={() => openEditStory(story)} className="p-1.5 rounded-lg" style={mutedTextStyle} aria-label="Edit story"><Edit size={14}/></button>
        </div>
      </div>;
    };
    return (
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div><h1 className="text-2xl font-bold mb-1">Product Backlog</h1><p className="text-sm" style={mutedTextStyle}>Refine, prioritize, and prepare work for upcoming sprints in {activeProject?.name}.</p></div>
          <div className="flex flex-wrap items-center gap-2"><button onClick={openNewStory} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium text-sm" style={{backgroundColor:theme.accent}}><Plus size={16}/>Add Story</button><button onClick={() => { setActiveView('assistant'); setInputText('Review my project backlog and recommend story refinements, priorities, and sprint-ready items.'); }} className="flex items-center gap-2 px-3 py-2 rounded-xl border text-sm" style={inputStyle}><Sparkles size={15}/>AI refinement</button></div>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 mb-5">
          {[{label:'Backlog items',value:projectStories.length,icon:Layers},{label:'Total story points',value:totalPoints,icon:Target},{label:'Unassigned work',value:unassignedCount,icon:Users},{label:'Sprint-ready',value:readyCount,icon:CheckCircle2}].map(item=><div key={item.label} className="rounded-xl border p-3 sm:p-4" style={cardStyle}><div className="flex items-center justify-between"><span className="text-xs" style={mutedTextStyle}>{item.label}</span><item.icon size={15} style={accentStyle}/></div><div className="text-2xl font-bold mt-2">{item.value}</div></div>)}
        </div>
        <div className="flex items-center gap-1 overflow-x-auto border-b mb-5" style={borderStyle} role="tablist" aria-label="Backlog sections">
          {backlogTabs.map(tab=><button key={tab.id} role="tab" aria-selected={backlogSection===tab.id} onClick={()=>setBacklogSection(tab.id)} className="flex items-center gap-2 px-3 py-3 text-sm whitespace-nowrap border-b-2" style={{borderColor:backlogSection===tab.id?theme.accent:'transparent',color:backlogSection===tab.id?theme.accent:theme.textMuted}}><tab.icon size={14}/>{tab.label}</button>)}
        </div>
        {backlogSection === 'overview' && <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 rounded-2xl border p-4 sm:p-5" style={cardStyle}><div className="flex items-center justify-between mb-4"><div><h2 className="font-semibold">Backlog health</h2><p className="text-xs mt-1" style={mutedTextStyle}>Quality and readiness signals from your current stories</p></div><span className="text-xs px-2 py-1 rounded-lg" style={{backgroundColor:`${theme.accent}15`,color:theme.accent}}>Live project data</span></div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{[{label:'High priority',value:projectStories.filter(s=>s.priority==='high'&&s.status!=='done').length,color:theme.dangerRed},{label:'Missing owner',value:unassignedCount,color:theme.warningYellow},{label:'Needs refinement',value:projectStories.filter(s=>!readinessFor(s).ready&&s.status!=='done').length,color:theme.accent}].map(x=><div key={x.label} className="rounded-xl p-3" style={{backgroundColor:theme.bgPanel}}><div className="text-xl font-bold" style={{color:x.color}}>{x.value}</div><div className="text-xs mt-1" style={mutedTextStyle}>{x.label}</div></div>)}</div>
            <div className="mt-5"><div className="flex justify-between text-xs mb-2"><span style={mutedTextStyle}>Sprint readiness</span><strong>{projectStories.length?Math.round(readyCount/Math.max(1,projectStories.filter(s=>s.status!=='done').length)*100):0}%</strong></div><div className="h-2 rounded-full overflow-hidden" style={{backgroundColor:theme.borderMain}}><div className="h-full rounded-full" style={{width:`${projectStories.length?readyCount/Math.max(1,projectStories.filter(s=>s.status!=='done').length)*100:0}%`,backgroundColor:theme.successGreen}}/></div></div>
          </div>
          <div className="rounded-2xl border p-4 sm:p-5" style={cardStyle}><div className="flex items-center gap-2 mb-3"><Sparkles size={17} style={accentStyle}/><h2 className="font-semibold">Backlog suggestions</h2></div><div className="space-y-3">{unassignedCount>0&&<div className="text-sm"><strong>Assign owners</strong><p className="text-xs mt-1" style={mutedTextStyle}>{unassignedCount} unfinished stories have no assignee.</p></div>}{projectStories.some(s=>!readinessFor(s).ready&&s.status!=='done')&&<div className="text-sm"><strong>Refine incomplete stories</strong><p className="text-xs mt-1" style={mutedTextStyle}>Add a clear user-story statement and acceptance criteria before planning.</p></div>}{!unassignedCount&&!projectStories.some(s=>!readinessFor(s).ready&&s.status!=='done')&&<p className="text-sm" style={mutedTextStyle}>Your active backlog is in good shape. Review priorities before the next sprint.</p>}</div><button onClick={()=>setBacklogSection('refinement')} className="mt-4 text-xs font-medium" style={accentStyle}>Review readiness <ArrowRight size={12} className="inline ml-1"/></button></div>
          <div className="xl:col-span-3 rounded-2xl border p-4" style={cardStyle}><div className="flex items-center justify-between mb-3"><h2 className="font-semibold">Recently updated backlog items</h2><button onClick={()=>setBacklogSection('items')} className="text-xs" style={accentStyle}>View all</button></div><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{projectStories.slice(0,4).map(s=>storyCard(s,true))}{projectStories.length===0&&<p className="text-sm" style={mutedTextStyle}>No backlog items yet. Add your first user story to get started.</p>}</div></div>
        </div>}
        {backlogSection === 'items' && <div>
          <div className="flex flex-col md:flex-row gap-2 mb-4"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={dimTextStyle}/><input value={backlogSearch} onChange={e=>setBacklogSearch(e.target.value)} placeholder="Search stories, IDs, descriptions, assignees..." className="w-full h-10 rounded-xl border pl-9 pr-3 text-sm" style={inputStyle}/></div><select value={backlogPriority} onChange={e=>setBacklogPriority(e.target.value as any)} className="h-10 rounded-xl border px-3 text-sm" style={inputStyle}><option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option></select><div className="flex gap-1 border rounded-xl p-1" style={borderStyle}><button onClick={()=>setSelectedKanbanTab('kanban')} className="px-2 rounded-lg" style={selectedKanbanTab==='kanban'?{backgroundColor:theme.accent,color:'#fff'}:mutedTextStyle}><Columns size={16}/></button><button onClick={()=>setSelectedKanbanTab('list')} className="px-2 rounded-lg" style={selectedKanbanTab==='list'?{backgroundColor:theme.accent,color:'#fff'}:mutedTextStyle}><List size={16}/></button></div></div>
          {selectedBacklogIds.length>0&&<div className="flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 mb-4" style={{backgroundColor:`${theme.accent}12`}}><span className="text-sm font-medium">{selectedBacklogIds.length} selected</span><div className="flex gap-2"><button onClick={startSprintWithSelection} className="text-xs px-3 py-2 rounded-lg text-white" style={{backgroundColor:theme.accent}}>Plan selected in sprint</button><button onClick={()=>setSelectedBacklogIds([])} className="text-xs px-3 py-2 rounded-lg border" style={inputStyle}>Clear</button></div></div>}
          {selectedKanbanTab==='kanban'?<div className="flex gap-4 overflow-x-auto pb-4">{kanbanColumns.map(col=>{const items=col.stories.filter(story=>filteredStories.some(x=>x.id===story.id));return <div key={col.id} className="flex-shrink-0 w-72" onDragOver={e=>e.preventDefault()} onDrop={e=>handleStoryDrop(e,col.id)}><div className="flex items-center gap-2 mb-3"><div className="w-3 h-3 rounded-full" style={{backgroundColor:col.color}}/><span className="font-semibold text-sm">{col.label}</span><span className="text-xs px-2 py-0.5 rounded-full" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>{items.length}</span></div><div className="space-y-2 min-h-[180px]">{items.map(story=>storyCard(story))}{!items.length&&<div className="text-xs text-center py-6 rounded-xl border border-dashed" style={{borderColor:theme.borderMain,color:theme.textDim}}>No matching items</div>}</div></div>})}</div>:<div className="rounded-2xl border overflow-x-auto" style={cardStyle}><table className="w-full min-w-[760px]"><thead><tr className="border-b" style={borderStyle}>{['','Story','Priority','Points','Status','Assignee','Requirement',''].map((h,i)=><th key={i} className="text-left p-3 text-xs font-semibold" style={mutedTextStyle}>{h}</th>)}</tr></thead><tbody>{filteredStories.map(story=><tr key={story.id} className="border-b last:border-0" style={borderStyle}><td className="p-3"><input type="checkbox" checked={selectedBacklogIds.includes(story.id)} onChange={e=>setSelectedBacklogIds(prev=>e.target.checked?[...prev,story.id]:prev.filter(id=>id!==story.id))}/></td><td className="p-3"><button onClick={()=>openEditStory(story)} className="text-sm font-medium text-left">{story.title}</button><div className="text-[10px]" style={dimTextStyle}>{story.id}</div></td><td className="p-3 text-xs capitalize">{story.priority}</td><td className="p-3 text-sm">{story.storyPoints}</td><td className="p-3 text-xs capitalize">{story.status.replace('_',' ')}</td><td className="p-3 text-xs">{story.assignee||'Unassigned'}</td><td className="p-3 text-xs">{projectRequirements.find(r=>r.id===story.requirementId)?.title||'—'}</td><td className="p-3 text-right"><button onClick={()=>handleDeleteStory(story.id)} className="p-1.5" style={{color:theme.dangerRed}}><Trash2 size={14}/></button></td></tr>)}{!filteredStories.length&&<tr><td colSpan={8} className="p-8 text-center text-sm" style={mutedTextStyle}>No matching backlog items.</td></tr>}</tbody></table></div>}
        </div>}
        {backlogSection === 'prioritization' && <div className="rounded-2xl border p-4" style={cardStyle}>
          <div className="mb-4">
            <h2 className="font-semibold">Priority ranking</h2>
            <p className="text-xs mt-1" style={mutedTextStyle}>Stories are grouped by priority and ranked by story-point estimate within each category.</p>
          </div>
          <div className="space-y-5">
            {priorityGroups.map(group => <section key={group.id}>
              <div className="flex items-center justify-between gap-3 mb-2 pb-2 border-b" style={borderStyle}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: group.color }} />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">{group.label}</h3>
                    <p className="text-[11px]" style={mutedTextStyle}>{group.description}</p>
                  </div>
                </div>
                <span className="text-xs rounded-full px-2 py-1 shrink-0" style={{ backgroundColor: theme.bgHover, color: theme.textMuted }}>{group.stories.length}</span>
              </div>
              {group.stories.length ? <div className="flex flex-col gap-2">
                {group.stories.map((story, index) => <div key={story.id} className="flex flex-col items-stretch gap-3 rounded-xl p-4 border" style={{ backgroundColor: theme.bgPanel, borderColor: theme.borderMain }}>
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-bold" style={{ backgroundColor: theme.bgHover }}>{index + 1}</div>
                    <div className="flex-1 min-w-0">
                      <button onClick={() => openEditStory(story)} className="text-sm font-semibold text-left whitespace-normal break-words hover:underline">{story.title}</button>
                      <p className="text-xs mt-1" style={mutedTextStyle}>{story.storyPoints} SP · {story.status.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-11">
                    <span className="text-xs capitalize font-medium" style={{ color: group.color }}>{group.id} priority</span>
                    <button onClick={() => setSelectedBacklogIds(prev => prev.includes(story.id) ? prev.filter(id => id !== story.id) : [...prev, story.id])} className="text-xs px-3 py-1.5 rounded-lg border shrink-0" style={inputStyle}>{selectedBacklogIds.includes(story.id) ? 'Selected' : 'Select'}</button>
                  </div>
                </div>)}
              </div> : <p className="text-xs py-3" style={mutedTextStyle}>No {group.id}-priority stories.</p>}
            </section>)}
            {!rankedStories.length && <p className="text-sm text-center py-5" style={mutedTextStyle}>No backlog items to prioritize yet.</p>}
          </div>
        </div>}
        {backlogSection === 'dependencies' && <div className="rounded-2xl border p-4" style={cardStyle}><h2 className="font-semibold mb-1">Requirement relationships</h2><p className="text-xs mb-4" style={mutedTextStyle}>Current dependency view uses requirement links and sprint assignments. Explicit story-to-story dependency editing can be added when dependency fields are introduced to the data model.</p><div className="space-y-3">{projectStories.map(story=>{const req=projectRequirements.find(r=>r.id===story.requirementId);const sprint=projectSprints.find(sp=>sp.storyIds.includes(story.id));return <div key={story.id} className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl p-3" style={{backgroundColor:theme.bgPanel}}><div className="flex-1"><div className="text-sm font-medium">{story.title}</div><div className="text-xs mt-1" style={mutedTextStyle}>Requirement: {req?.title||'Not linked'}</div></div><ArrowRight size={14} style={dimTextStyle}/><div className="text-xs sm:w-44" style={mutedTextStyle}>{sprint?.name||'Not assigned to a sprint'}</div></div>})}{!projectStories.length&&<p className="text-sm" style={mutedTextStyle}>No stories available.</p>}</div></div>}
        {backlogSection === 'refinement' && <div className="rounded-2xl border p-4" style={cardStyle}><div className="flex items-center justify-between mb-4"><div><h2 className="font-semibold">Definition of Ready</h2><p className="text-xs mt-1" style={mutedTextStyle}>Check each story for the minimum information needed before sprint planning.</p></div><span className="text-xs px-2 py-1 rounded-lg" style={{backgroundColor:`${theme.accent}15`,color:theme.accent}}>Live project data</span></div><div className="space-y-3">{projectStories.filter(s=>s.status!=='done').map(story=>{const r=readinessFor(story);const labels=['Title defined','User-story statement complete','Acceptance criteria added','Priority assigned','Story points estimated'];return <div key={story.id} className="rounded-xl border p-3" style={borderStyle}><div className="flex items-center justify-between gap-2 mb-2"><button onClick={()=>openEditStory(story)} className="text-sm font-medium text-left">{story.title}</button><span className="text-xs font-semibold" style={{color:r.ready?theme.successGreen:theme.warningYellow}}>{r.score}/5 {r.ready?'Ready':'Needs work'}</span></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-1">{labels.map((label,i)=><div key={label} className="flex items-center gap-2 text-xs" style={{color:r.checks[i]?theme.successGreen:theme.textMuted}}>{r.checks[i]?<CheckCircle2 size={13}/>:<AlertCircle size={13}/>} {label}</div>)}</div></div>})}{!projectStories.some(s=>s.status!=='done')&&<p className="text-sm" style={mutedTextStyle}>No unfinished stories need refinement.</p>}</div></div>}
      </div>
    );
  };
  // =========================================================
  // RENDER: SPRINTS
  // =========================================================
  const renderSprints = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold mb-1">Sprint Board</h1><p style={mutedTextStyle}>Track your sprint progress</p></div>
        <button onClick={() => setIsNewSprintModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium" style={{ backgroundColor: theme.accent }}><Plus size={18} />New Sprint</button>
      </div>
      {projectSprints.length === 0 && <div className="rounded-2xl border p-8 text-center" style={cardStyle}><p className="text-sm" style={mutedTextStyle}>No sprints yet.</p></div>}
      {projectSprints.map(sprint => {
        const done = sprint.storyIds.filter(id => userStories.find(s => s.id === id)?.status === 'done').length;
        const pct = sprint.storyIds.length > 0 ? (done / sprint.storyIds.length) * 100 : 0;
        return (
          <div key={sprint.id} className="rounded-2xl border p-5 mb-4" style={cardStyle}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3"><div className={`w-3 h-3 rounded-full ${sprint.status === 'active' ? 'animate-pulse' : ''}`} style={{ backgroundColor: sprint.status === 'active' ? theme.successGreen : sprint.status === 'completed' ? theme.accent : theme.textMuted }} /><div><h3 className="font-semibold">{sprint.name}</h3><p className="text-sm" style={mutedTextStyle}>{sprint.goal}</p></div></div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium capitalize px-3 py-1 rounded-lg" style={{ backgroundColor: sprint.status === 'active' ? `${theme.successGreen}20` : `${theme.accent}20`, color: sprint.status === 'active' ? theme.successGreen : theme.accent }}>{sprint.status}</span>
                {sprint.status === 'planning' && <button onClick={() => handleStartSprint(sprint.id)} className="text-xs px-3 py-1 rounded-lg text-white" style={{ backgroundColor: theme.accent }}>Start</button>}
                {sprint.status === 'active' && <button onClick={() => handleCompleteSprint(sprint.id)} className="text-xs px-3 py-1 rounded-lg border" style={inputStyle}>Complete</button>}
              </div>
            </div>
            <div className="flex items-center gap-6 mb-4"><div className="flex items-center gap-2"><Calendar size={14} style={dimTextStyle} /><span className="text-sm" style={mutedTextStyle}>{sprint.startDate} - {sprint.endDate}</span></div><div className="flex items-center gap-2"><ClipboardList size={14} style={dimTextStyle} /><span className="text-sm" style={mutedTextStyle}>{sprint.storyIds.length} stories</span></div></div>
            <div className="mb-4"><div className="flex items-center justify-between mb-2"><span className="text-xs font-medium" style={mutedTextStyle}>Progress</span><span className="text-xs font-bold" style={accentStyle}>{Math.round(pct)}%</span></div><div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.borderMain }}><div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: theme.accent }} /></div></div>
            <div className="flex flex-wrap gap-2">{sprint.storyIds.map(id => { const s = userStories.find(x => x.id === id); if (!s) return null; return <span key={id} className="text-xs px-3 py-1.5 rounded-lg border" style={{ ...borderStyle, backgroundColor: theme.bgHover }}>{s.title}</span>; })}{sprint.storyIds.length === 0 && <span className="text-xs" style={dimTextStyle}>No stories</span>}</div>
          </div>
        );
      })}
    </div>
  );

  // =========================================================
  // RENDER: ROADMAP & RELEASE PLANNING
  // =========================================================
  const renderRoadmap = () => {
    const statusMeta: Record<RoadmapStatus, { label: string; color: string }> = {
      planned: { label: 'Planned', color: theme.textMuted },
      on_track: { label: 'On track', color: theme.successGreen },
      at_risk: { label: 'At risk', color: theme.warningYellow },
      delayed: { label: 'Delayed', color: theme.dangerRed },
      completed: { label: 'Completed', color: '#0ea5e9' },
    };
    const filteredItems = projectRoadmapItems.filter(item => roadmapStatusFilter === 'all' || item.status === roadmapStatusFilter);
    const stepMonths = roadmapView === 'monthly' ? 1 : roadmapView === 'quarterly' ? 3 : 12;
    const cellCount = roadmapView === 'monthly' ? 6 : roadmapView === 'quarterly' ? 4 : 12;
    const anchorMonth = roadmapView === 'quarterly' ? 9 : roadmapView === 'yearly' ? 0 : 11;
    const base = new Date(Date.UTC(2026, anchorMonth + roadmapOffset * stepMonths, 1));
    const visibleEnd = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + cellCount * stepMonths, 1));
    const visibleDuration = visibleEnd.getTime() - base.getTime();
    const cells = Array.from({ length: cellCount }, (_, index) => {
      const date = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + index * stepMonths, 1));
      const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
      return roadmapView === 'monthly' ? `${month} ${String(date.getUTCFullYear()).slice(-2)}` : roadmapView === 'quarterly' ? `Q${Math.floor(date.getUTCMonth() / 3) + 1} ${date.getUTCFullYear()}` : month;
    });
    const rangeLabel = `${base.toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })} – ${new Date(visibleEnd.getTime() - 86400000).toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })}`;
    const statusCount = (status: RoadmapStatus) => projectRoadmapItems.filter(item => item.status === status).length;
    const averageProgress = projectRoadmapItems.length ? Math.round(projectRoadmapItems.reduce((sum, item) => sum + item.progress, 0) / projectRoadmapItems.length) : 0;
    const upcoming = [...projectRoadmapItems].filter(item => item.status !== 'completed').sort((a, b) => a.endDate.localeCompare(b.endDate)).slice(0, 3);
    const advisorItems = [
      ...projectRoadmapItems.filter(item => item.status === 'delayed' || item.status === 'at_risk').map(item => ({ title: `${item.title} needs attention`, detail: `${statusMeta[item.status].label} · target ${formatDisplayDate(item.endDate)}`, color: statusMeta[item.status].color })),
      ...projectRoadmapItems.filter(item => item.priority === 'high' && item.status === 'planned').map(item => ({ title: `Schedule ${item.title}`, detail: 'High-priority initiative is still planned and has not started.', color: theme.accent })),
      ...projectStories.filter(story => story.priority === 'high' && story.status !== 'done' && !story.assignee).slice(0, 2).map(story => ({ title: `Assign ${story.title}`, detail: 'A high-priority story is not assigned to a team member.', color: theme.warningYellow })),
    ].slice(0, 4);
    const openCreate = () => {
      setEditingRoadmapItem(null);
      setRoadmapForm({ title: '', description: '', owner: '', priority: 'medium', status: 'planned', startDate: '2026-12-01', endDate: '2027-01-31', progress: '0', release: '', milestones: '', dependency: '' });
      setIsRoadmapModalOpen(true);
    };
    const openEdit = (item: RoadmapInitiative) => {
      setEditingRoadmapItem(item);
      setRoadmapForm({ title: item.title, description: item.description, owner: item.owner, priority: item.priority, status: item.status, startDate: item.startDate, endDate: item.endDate, progress: String(item.progress), release: item.release, milestones: item.milestones.join(', '), dependency: item.dependency });
      setIsRoadmapModalOpen(true);
    };
    const saveInitiative = () => {
      if (!roadmapForm.title.trim()) return showToast('error', 'Initiative title is required.');
      if (!roadmapForm.startDate || !roadmapForm.endDate || roadmapForm.endDate < roadmapForm.startDate) return showToast('error', 'Choose a valid date range.');
      const progress = Math.max(0, Math.min(100, Number(roadmapForm.progress) || 0));
      const item: RoadmapInitiative = {
        id: editingRoadmapItem?.id || `roadmap-${Date.now()}`,
        projectId: activeProjectId,
        title: roadmapForm.title.trim(), description: roadmapForm.description.trim(), owner: roadmapForm.owner.trim(),
        priority: roadmapForm.priority, status: roadmapForm.status, startDate: roadmapForm.startDate, endDate: roadmapForm.endDate,
        progress: roadmapForm.status === 'completed' ? 100 : progress,
        release: roadmapForm.release.trim(),
        milestones: roadmapForm.milestones.split(',').map(value => value.trim()).filter(Boolean),
        dependency: roadmapForm.dependency.trim(),
      };
      setRoadmapItems(prev => editingRoadmapItem ? prev.map(existing => existing.id === item.id ? item : existing) : [item, ...prev]);
      setIsRoadmapModalOpen(false);
      setEditingRoadmapItem(null);
      showToast('success', editingRoadmapItem ? 'Initiative updated.' : 'Initiative created.');
    };
    const shiftTimeline = (direction: number) => setRoadmapOffset(value => value + direction);
    const exportRoadmap = () => {
      const rows = [['Initiative', 'Owner', 'Priority', 'Status', 'Start', 'End', 'Progress', 'Release', 'Milestones', 'Dependency'], ...projectRoadmapItems.map(item => [item.title, item.owner, item.priority, statusMeta[item.status].label, item.startDate, item.endDate, `${item.progress}%`, item.release, item.milestones.join('; '), item.dependency])];
      const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = `roadmap-${activeProjectId}.csv`; anchor.click(); URL.revokeObjectURL(url);
      showToast('success', 'Roadmap exported.');
    };
    return (
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
          <div><div className="flex items-center gap-2"><h1 className="text-2xl font-bold">Product Roadmap</h1><span className="text-[10px] px-2 py-1 rounded-full" style={{ backgroundColor: `${theme.accent}15`, color: theme.accent }}>Planning</span></div><p className="text-sm mt-1" style={mutedTextStyle}>Plan initiatives, coordinate releases and monitor delivery milestones for {activeProject?.name || 'this project'}.</p></div>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportRoadmap} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm" style={inputStyle}><Download size={15}/>Export CSV</button>
            <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white" style={{ backgroundColor: theme.accent }}><Plus size={15}/>Add initiative</button>
          </div>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            { label: 'Total initiatives', value: projectRoadmapItems.length, hint: 'In this project', color: theme.accent },
            { label: 'On track', value: statusCount('on_track'), hint: 'Healthy delivery', color: theme.successGreen },
            { label: 'At risk / delayed', value: statusCount('at_risk') + statusCount('delayed'), hint: 'Needs attention', color: theme.warningYellow },
            { label: 'Average progress', value: `${averageProgress}%`, hint: 'Across initiatives', color: '#0ea5e9' },
          ].map(metric => <div key={metric.label} className="rounded-xl border p-4" style={cardStyle}><p className="text-xs" style={mutedTextStyle}>{metric.label}</p><p className="text-2xl font-bold mt-1" style={{ color: metric.color }}>{metric.value}</p><p className="text-[11px] mt-1" style={mutedTextStyle}>{metric.hint}</p></div>)}
        </div>

        <section className="rounded-2xl border p-4 sm:p-5 space-y-4" style={cardStyle}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div><h2 className="font-semibold">Roadmap timeline</h2><p className="text-xs mt-1" style={mutedTextStyle}>{rangeLabel} · {filteredItems.length} initiatives shown</p></div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg p-1" style={{ backgroundColor: theme.bgHover }}>
                {(['monthly', 'quarterly', 'yearly'] as const).map(view => <button key={view} onClick={() => { setRoadmapView(view); setRoadmapOffset(0); }} className="rounded-md px-2.5 py-1.5 text-xs font-medium capitalize" style={{ backgroundColor: roadmapView === view ? theme.bgCard : 'transparent', color: roadmapView === view ? theme.textMain : theme.textMuted, boxShadow: roadmapView === view ? '0 1px 3px rgba(0,0,0,.12)' : 'none' }}>{view}</button>)}
              </div>
              <div className="flex items-center gap-1"><button onClick={() => shiftTimeline(-1)} aria-label="Previous timeline period" className="rounded-lg border p-2" style={inputStyle}><ChevronLeft size={15}/></button><button onClick={() => setRoadmapOffset(0)} className="rounded-lg border px-2.5 py-2 text-xs" style={inputStyle}>Today</button><button onClick={() => shiftTimeline(1)} aria-label="Next timeline period" className="rounded-lg border p-2" style={inputStyle}><ChevronRight size={15}/></button></div>
              <select value={roadmapStatusFilter} onChange={e => setRoadmapStatusFilter(e.target.value as 'all' | RoadmapStatus)} className="rounded-lg border px-2.5 py-2 text-xs" style={inputStyle}><option value="all">All statuses</option><option value="planned">Planned</option><option value="on_track">On track</option><option value="at_risk">At risk</option><option value="delayed">Delayed</option><option value="completed">Completed</option></select>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border" style={borderStyle}>
            <div className="min-w-[760px]">
              <div className="grid" style={{ gridTemplateColumns: `220px repeat(${cellCount}, minmax(72px, 1fr))`, backgroundColor: theme.bgPanel }}>
                <div className="p-3 text-[10px] font-semibold uppercase tracking-wide" style={mutedTextStyle}>Initiative</div>
                {cells.map((cell, index) => <div key={`${cell}-${index}`} className="border-l p-3 text-center text-[10px] font-semibold" style={{ ...borderStyle, color: theme.textMuted }}>{cell}</div>)}
              </div>
              {filteredItems.map(item => {
                const start = new Date(`${item.startDate}T00:00:00.000Z`).getTime();
                const end = new Date(`${item.endDate}T23:59:59.999Z`).getTime();
                const clippedStart = Math.max(start, base.getTime());
                const clippedEnd = Math.min(end, visibleEnd.getTime());
                const visible = clippedEnd > clippedStart;
                const left = Math.max(0, Math.min(100, ((clippedStart - base.getTime()) / visibleDuration) * 100));
                const width = Math.max(0, Math.min(100 - left, ((clippedEnd - clippedStart) / visibleDuration) * 100));
                const color = statusMeta[item.status].color;
                return <div key={item.id} className="grid border-t" style={{ ...borderStyle, gridTemplateColumns: `220px repeat(${cellCount}, minmax(72px, 1fr))` }}>
                  <div className="flex items-center gap-2 px-3 py-3 min-w-0"><div className="min-w-0 flex-1"><button onClick={() => openEdit(item)} className="block max-w-full truncate text-left text-xs font-semibold hover:underline">{item.title}</button><p className="text-[10px] mt-1 truncate" style={mutedTextStyle}>{item.release || 'No release'} · {item.progress}%</p></div><button onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`} className="rounded-md p-1.5" style={mutedTextStyle}><Pencil size={12}/></button></div>
                  <div className="relative" style={{ gridColumn: `2 / span ${cellCount}`, minHeight: 58, backgroundImage: `linear-gradient(to right, ${theme.borderMain} 1px, transparent 1px)`, backgroundSize: `${100 / cellCount}% 100%` }}>
                    {visible && <button onClick={() => openEdit(item)} title={`${item.title}: ${item.progress}% · ${statusMeta[item.status].label}`} className="absolute top-1/2 h-7 -translate-y-1/2 overflow-hidden rounded-full text-left" style={{ left: `${left}%`, width: `${width}%`, minWidth: 14, backgroundColor: `${color}25`, border: `1px solid ${color}80` }}><span className="block h-full rounded-full" style={{ width: `${item.progress}%`, backgroundColor: color, opacity: .8 }} /></button>}
                  </div>
                </div>;
              })}
              {!filteredItems.length && <div className="p-8 text-center text-sm" style={mutedTextStyle}>No initiatives match this filter. Add an initiative or change the status filter.</div>}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-[11px]" style={mutedTextStyle}>{(Object.keys(statusMeta) as RoadmapStatus[]).map(status => <span key={status} className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusMeta[status].color }}/>{statusMeta[status].label}</span>)}</div>
        </section>

        <div className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
          <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
            <div className="flex items-center justify-between gap-3 mb-4"><div><h2 className="font-semibold">Milestones & releases</h2><p className="text-xs mt-1" style={mutedTextStyle}>Key checkpoints grouped by initiative</p></div><Rocket size={18} style={accentStyle}/></div>
            <div className="space-y-3">{projectRoadmapItems.length ? projectRoadmapItems.map(item => <div key={item.id} className="rounded-xl p-3" style={{ backgroundColor: theme.bgPanel }}><div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="text-sm font-semibold">{item.title}</p><p className="text-[11px] mt-0.5" style={mutedTextStyle}>{item.release || 'Release not assigned'} · Target {formatDisplayDate(item.endDate)}</p></div><span className="text-[10px] px-2 py-1 rounded-full" style={{ backgroundColor: `${statusMeta[item.status].color}18`, color: statusMeta[item.status].color }}>{statusMeta[item.status].label}</span></div><div className="mt-3 flex flex-wrap gap-1.5">{item.milestones.length ? item.milestones.map((milestone, index) => <span key={`${item.id}-${index}`} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px]" style={borderStyle}><Flag size={10} style={accentStyle}/>{milestone}</span>) : <span className="text-[11px]" style={mutedTextStyle}>No milestones added yet.</span>}</div></div>) : <p className="py-6 text-center text-sm" style={mutedTextStyle}>Add an initiative to start planning releases and milestones.</p>}</div>
          </section>
          <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><div><h2 className="font-semibold">Roadmap Advisor</h2><p className="text-xs mt-1" style={mutedTextStyle}>Rule-based planning insights from current project data</p></div><Sparkles size={18} style={accentStyle}/></div>
            {advisorItems.length ? <div className="space-y-2">{advisorItems.map((item, index) => <div key={`${item.title}-${index}`} className="flex items-start gap-2 rounded-xl p-3" style={{ backgroundColor: theme.bgPanel }}><span className="mt-1 h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }}/><div><p className="text-xs font-semibold">{item.title}</p><p className="text-[11px] mt-1" style={mutedTextStyle}>{item.detail}</p></div></div>)}</div> : <div className="rounded-xl p-4 text-sm" style={{ backgroundColor: theme.bgPanel, color: theme.textMuted }}>No immediate roadmap risks detected from the available project data.</div>}
            <p className="text-[10px] mt-3" style={mutedTextStyle}>These are local heuristic suggestions, not output from a connected AI service.</p>
          </section>
        </div>

        <section className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
          <div className="flex items-center justify-between mb-3"><div><h2 className="font-semibold">Upcoming delivery checkpoints</h2><p className="text-xs mt-1" style={mutedTextStyle}>Nearest unfinished target dates</p></div><CalendarDays size={18} style={accentStyle}/></div>
          {upcoming.length ? <div className="grid gap-2 md:grid-cols-3">{upcoming.map(item => <div key={item.id} className="rounded-xl border p-3" style={borderStyle}><p className="text-xs font-semibold">{item.title}</p><p className="text-[11px] mt-1" style={mutedTextStyle}>{formatDisplayDate(item.endDate)} · {item.owner || 'Owner not assigned'}</p><div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.bgHover }}><div className="h-full rounded-full" style={{ width: `${item.progress}%`, backgroundColor: statusMeta[item.status].color }}/></div><p className="text-[10px] mt-1" style={mutedTextStyle}>{item.progress}% complete</p></div>)}</div> : <p className="text-sm py-4" style={mutedTextStyle}>No upcoming checkpoints. Add a new initiative to plan delivery.</p>}
        </section>

        {isRoadmapModalOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) setIsRoadmapModalOpen(false); }}><div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border p-5 shadow-2xl" style={cardStyle}>
          <div className="flex items-center justify-between gap-3 mb-4"><div><h2 className="text-lg font-semibold">{editingRoadmapItem ? 'Edit initiative' : 'Create initiative'}</h2><p className="text-xs mt-1" style={mutedTextStyle}>Define dates, ownership, release and delivery checkpoints.</p></div><button onClick={() => setIsRoadmapModalOpen(false)} className="rounded-lg p-2" style={mutedTextStyle} aria-label="Close initiative form"><X size={18}/></button></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2 text-xs font-medium">Initiative title<input value={roadmapForm.title} onChange={e => setRoadmapForm(v => ({ ...v, title: e.target.value }))} placeholder="e.g. Customer onboarding" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="sm:col-span-2 text-xs font-medium">Description<textarea value={roadmapForm.description} onChange={e => setRoadmapForm(v => ({ ...v, description: e.target.value }))} rows={2} placeholder="What outcome will this initiative deliver?" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="text-xs font-medium">Owner<input value={roadmapForm.owner} onChange={e => setRoadmapForm(v => ({ ...v, owner: e.target.value }))} placeholder="Team or person" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="text-xs font-medium">Release<input value={roadmapForm.release} onChange={e => setRoadmapForm(v => ({ ...v, release: e.target.value }))} placeholder="e.g. Release 1.2" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="text-xs font-medium">Start date<input type="date" value={roadmapForm.startDate} onChange={e => setRoadmapForm(v => ({ ...v, startDate: e.target.value }))} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="text-xs font-medium">Target date<input type="date" value={roadmapForm.endDate} min={roadmapForm.startDate} onChange={e => setRoadmapForm(v => ({ ...v, endDate: e.target.value }))} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="text-xs font-medium">Priority<select value={roadmapForm.priority} onChange={e => setRoadmapForm(v => ({ ...v, priority: e.target.value as RoadmapInitiative['priority'] }))} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
            <label className="text-xs font-medium">Status<select value={roadmapForm.status} onChange={e => setRoadmapForm(v => ({ ...v, status: e.target.value as RoadmapStatus }))} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}><option value="planned">Planned</option><option value="on_track">On track</option><option value="at_risk">At risk</option><option value="delayed">Delayed</option><option value="completed">Completed</option></select></label>
            <label className="text-xs font-medium">Progress (%)<input type="number" min="0" max="100" value={roadmapForm.progress} onChange={e => setRoadmapForm(v => ({ ...v, progress: e.target.value }))} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="sm:col-span-2 text-xs font-medium">Milestones <span style={mutedTextStyle}>(comma-separated)</span><input value={roadmapForm.milestones} onChange={e => setRoadmapForm(v => ({ ...v, milestones: e.target.value }))} placeholder="Design approved, Beta release, Launch" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
            <label className="sm:col-span-2 text-xs font-medium">Dependency<input value={roadmapForm.dependency} onChange={e => setRoadmapForm(v => ({ ...v, dependency: e.target.value }))} placeholder="Requirement, initiative or external dependency" className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm" style={inputStyle}/></label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-5"><div>{editingRoadmapItem && <button onClick={() => confirmAction('Delete initiative', `Delete “${editingRoadmapItem.title}” from this roadmap?`, () => { setRoadmapItems(prev => prev.filter(item => item.id !== editingRoadmapItem.id)); setIsRoadmapModalOpen(false); setEditingRoadmapItem(null); showToast('success', 'Initiative deleted.'); })} className="rounded-lg border px-3 py-2 text-sm" style={{ borderColor: `${theme.dangerRed}70`, color: theme.dangerRed }}><Trash2 size={14} className="inline mr-1.5"/>Delete</button>}</div><div className="flex gap-2"><button onClick={() => setIsRoadmapModalOpen(false)} className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}>Cancel</button><button onClick={saveInitiative} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: theme.accent }}><Save size={14} className="inline mr-1.5"/>Save initiative</button></div></div>
        </div></div>}
      </div>
    );
  };

  // =========================================================
  // RENDER: TEAM
  // =========================================================
  const renderTeam = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold mb-1">Team</h1><p style={mutedTextStyle}>Members, roles & workload</p></div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium text-sm" style={{ backgroundColor: theme.accent }}><UserPlus size={16} />Invite</button>
      </div>
      <div className="rounded-2xl border" style={cardStyle}>
        <div className="flex items-center justify-between p-5 border-b" style={borderStyle}><h3 className="font-semibold">Team members</h3><span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: theme.bgHover, color: theme.textMuted }}>{teamWorkload.length} members</span></div>
        <div className="divide-y" style={{ borderColor: theme.borderMain }}>
          {teamWorkload.map(m => (
            <div key={m.name} className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold" style={{ backgroundColor: theme.accent }}>{m.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium">{m.name}</p><p className="text-xs" style={mutedTextStyle}>{m.role}</p></div>
              <div className="hidden md:block w-48">
                <div className="flex items-center justify-between text-xs mb-1"><span style={mutedTextStyle}>Workload</span><span style={{ color: m.over ? theme.dangerRed : theme.textMuted, fontWeight: m.over ? 600 : 400 }}>{m.pts}/{m.cap} pts</span></div>
                <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.borderMain }}><div className="h-full rounded-full" style={{ width: `${Math.min(100, (m.pts / m.cap) * 100)}%`, backgroundColor: m.over ? theme.dangerRed : theme.accent }} /></div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-lg font-medium" style={{ backgroundColor: m.over ? `${theme.dangerRed}15` : `${theme.successGreen}15`, color: m.over ? theme.dangerRed : theme.successGreen }}>{m.over ? 'Overloaded' : 'Healthy'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: KNOWLEDGE BASE
  // =========================================================
  const renderKnowledgeBase = () => {
    const sources = ['Product-Spec.pdf', 'Design-System.fig', 'API-Contract.docx', 'Meeting-Notes.md'];
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div><h1 className="text-2xl font-bold mb-1">Knowledge Base</h1><p style={mutedTextStyle}>Uploaded docs & RAG search</p></div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium text-sm" style={{ backgroundColor: theme.accent }}><Upload size={16} />Upload</button>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border p-6" style={cardStyle}>
            <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={dimTextStyle} /><input placeholder="Ask anything about your project docs…" className="w-full pl-10 pr-4 py-3 rounded-xl border text-sm outline-none" style={inputStyle} /></div>
            <div className="mt-6 rounded-xl border p-4" style={{ borderColor: theme.borderMain, backgroundColor: theme.bgHover }}><p className="text-xs font-semibold uppercase mb-1" style={mutedTextStyle}>Example</p><p className="text-sm">"What are the acceptance criteria for US-03?"</p></div>
          </div>
          <div className="rounded-2xl border p-4" style={cardStyle}>
            <p className="text-sm font-semibold mb-3">Sources</p>
            <ul className="space-y-2">
              {sources.map(f => (<li key={f} className="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs" style={{ borderColor: theme.borderMain }}><FileText size={14} style={accentStyle} /><span className="flex-1 truncate">{f}</span><span className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: `${theme.successGreen}20`, color: theme.successGreen }}>indexed</span></li>))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  // =========================================================
  // RENDER: ESTIMATOR
  // =========================================================
  const renderEstimator = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6"><h1 className="text-2xl font-bold mb-1">AI Project Estimator</h1><p style={mutedTextStyle}>From idea to plan in seconds</p></div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <label className="text-xs font-semibold uppercase" style={mutedTextStyle}>Project idea</label>
          <textarea rows={6} value={estimatorIdea} onChange={e => setEstimatorIdea(e.target.value)} className="mt-2 w-full rounded-xl border p-3 text-sm outline-none" style={inputStyle} />
          <button onClick={handleEstimate} disabled={estimatorLoading} className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium text-sm disabled:opacity-60" style={{ backgroundColor: theme.accent }}>
            {estimatorLoading ? <Spinner color="#fff" size={14} /> : <Sparkles size={16} />}Estimate
          </button>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-xs font-semibold uppercase" style={mutedTextStyle}>Result</p>
          {estimatorResult ? (
            <div className="mt-3 grid grid-cols-2 gap-4">
              {[['Timeline', estimatorResult.timeline], ['Team size', estimatorResult.team], ['Complexity', estimatorResult.complexity], ['Cost', estimatorResult.cost]].map(([k, v]) => (<div key={k} className="rounded-xl border p-3" style={{ borderColor: theme.borderMain }}><p className="text-[11px] uppercase" style={mutedTextStyle}>{k}</p><p className="mt-1 text-lg font-semibold">{v}</p></div>))}
            </div>
          ) : (<div className="mt-4 text-center py-8 text-sm" style={mutedTextStyle}>Describe your project and click Estimate.</div>)}
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: TRACEABILITY
  // =========================================================
  const renderTraceability = () => {
    const rows = projectRequirements.map((req, i) => {
      const stories = projectStories.filter(s => s.requirementId === req.id);
      return { req, code: `REQ-${String(i + 1).padStart(2, '0')}`, storyTitles: stories.map(s => s.title), hasGap: stories.length === 0 };
    });
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mb-6"><h1 className="text-2xl font-bold mb-1">Requirement Traceability</h1><p style={mutedTextStyle}>Link requirements → stories → sprints → tests</p></div>
        <div className="rounded-2xl border overflow-x-auto" style={cardStyle}>
          <table className="w-full text-sm">
            <thead><tr className="border-b" style={borderStyle}>{['Requirement', 'Linked Stories', 'Sprint', 'Coverage'].map(h => <th key={h} className="text-left p-3 text-xs font-medium uppercase" style={mutedTextStyle}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={4} className="p-8 text-center" style={mutedTextStyle}>No requirements yet.</td></tr>}
              {rows.map(r => {
                const sprint = projectSprints.find(sp => sp.storyIds.some(id => projectStories.find(s => s.id === id)?.requirementId === r.req.id));
                return (
                  <tr key={r.req.id} className="border-b last:border-0" style={borderStyle}>
                    <td className="p-3"><p className="font-mono text-xs" style={dimTextStyle}>{r.code}</p><p className="font-medium mt-0.5">{r.req.title}</p></td>
                    <td className="p-3">{r.storyTitles.length === 0 ? <span className="text-xs italic" style={dimTextStyle}>None</span> : r.storyTitles.map(t => <span key={t} className="inline-block text-xs px-2 py-0.5 rounded mr-1 mb-1" style={{ backgroundColor: theme.bgHover }}>{t}</span>)}</td>
                    <td className="p-3 text-xs" style={mutedTextStyle}>{sprint?.name ?? '—'}</td>
                    <td className="p-3"><span className="text-xs px-2 py-1 rounded-lg font-medium" style={{ backgroundColor: r.hasGap ? `${theme.dangerRed}15` : `${theme.successGreen}15`, color: r.hasGap ? theme.dangerRed : theme.successGreen }}>{r.hasGap ? 'Gap' : 'Complete'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // =========================================================
  // RENDER: SIMULATOR
  // =========================================================
  const renderSimulator = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6"><h1 className="text-2xl font-bold mb-1">What-If Lab</h1><p style={mutedTextStyle}>Simulate changes and see their impact</p></div>
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <p className="text-sm font-semibold mb-4">Scenario</p>
          <label className="block text-xs mb-1" style={mutedTextStyle}>Change</label>
          <select value={simulatorScenario} onChange={e => setSimulatorScenario(e.target.value)} className="w-full rounded-xl border p-2.5 text-sm outline-none" style={inputStyle}>
            <option>Developer leaves the team</option><option>Sprint extended by 1 week</option><option>Remove a feature</option><option>Move deadline earlier</option>
          </select>
          <button onClick={handleRunSimulation} className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-medium text-sm" style={{ backgroundColor: theme.accent }}><Play size={14} />Run simulation</button>
        </div>
        <div className="rounded-2xl border p-5" style={cardStyle}>
          <div className="flex items-center gap-2 text-sm font-semibold mb-4"><FlaskConical size={16} style={{ color: '#a855f7' }} />Predicted impact</div>
          {simulation ? (<div className="space-y-3">{simulation.map(s => (<div key={s.label} className="flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm" style={{ borderColor: theme.borderMain }}><span style={mutedTextStyle}>{s.label}</span><span className="font-semibold" style={{ color: s.tone === 'rose' ? theme.dangerRed : s.tone === 'amber' ? theme.warningYellow : theme.successGreen }}>{s.value}</span></div>))}</div>)
            : (<div className="text-center py-8 text-sm" style={mutedTextStyle}>Configure a scenario and run the simulation.</div>)}
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: DOCUMENTS
  // =========================================================
  const renderDocuments = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold mb-1">Documents</h1><p style={mutedTextStyle}>Generated project documents</p></div>
        <button onClick={() => setIsGenerateDocOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium" style={{ backgroundColor: theme.accent }}><Sparkles size={18} />Generate Document</button>
      </div>
      {documents.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold mb-3" style={mutedTextStyle}>Generated</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map(doc => (
              <div key={doc.id} className="rounded-2xl border p-5 hover:shadow-lg transition" style={cardStyle}>
                <div className="flex items-center gap-3 mb-3"><div className="p-2.5 rounded-xl" style={{ backgroundColor: `${theme.accent}20` }}><FileText size={20} style={accentStyle} /></div><div><h3 className="font-semibold text-sm truncate">{doc.title}</h3><p className="text-xs" style={mutedTextStyle}>{formatDisplayDate(doc.createdAt)}</p></div></div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPreviewDocument(doc)} className="flex-1 py-2 rounded-lg text-xs font-medium" style={{ backgroundColor: theme.bgHover, color: theme.textSecondary }}>View</button>
                  <button onClick={() => handleDownloadDoc(doc)} className="p-2 rounded-lg" style={mutedTextStyle}><Download size={14} /></button>
                  <button onClick={() => setDocuments(prev => prev.filter(d => d.id !== doc.id))} className="p-2 rounded-lg" style={{ color: theme.dangerRed }}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <h2 className="text-sm font-semibold mb-3" style={mutedTextStyle}>Templates</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[{ type: 'PRD' as DocumentKind, icon: FileText, color: theme.accent }, { type: 'BRD' as DocumentKind, icon: FileJson, color: '#22c55e' }, { type: 'SRS' as DocumentKind, icon: FileCode, color: '#a855f7' }, { type: 'UAT' as DocumentKind, icon: ClipboardList, color: '#f97316' }, { type: 'REL' as DocumentKind, icon: Rocket, color: '#06b6d4' }, { type: 'EST' as DocumentKind, icon: Calculator, color: '#ec4899' }].map(doc => (
          <div key={doc.type} onClick={() => handleGenerateDocument(doc.type)} className="rounded-2xl border p-5 cursor-pointer hover:shadow-lg transition" style={cardStyle}>
            <div className="flex items-center gap-3 mb-3"><div className="p-2.5 rounded-xl" style={{ backgroundColor: `${doc.color}20` }}><doc.icon size={20} style={{ color: doc.color }} /></div><div><h3 className="font-semibold text-sm">{doc.type}</h3><p className="text-xs" style={mutedTextStyle}>Click to generate</p></div></div>
            <button className="w-full py-2 rounded-lg text-xs font-medium" style={{ backgroundColor: theme.bgHover, color: theme.textSecondary }}>Generate with AI</button>
          </div>
        ))}
      </div>
    </div>
  );

  // =========================================================
  // RENDER: ARCHITECTURE (completed)
  // =========================================================
  const renderArchitecture = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold mb-1">Architecture</h1><p style={mutedTextStyle}>System design and diagrams</p></div>
        <button onClick={() => setIsGenerateArchOpen(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-medium text-sm" style={{ backgroundColor: theme.accent }}><Sparkles size={18} />Generate Architecture</button>
      </div>
      <div className="rounded-2xl border overflow-hidden" style={cardStyle}>
        <div className="flex items-center justify-between p-5 border-b" style={borderStyle}>
          <h3 className="font-semibold">{architectureDiagram ? `${architectureDiagram.charAt(0).toUpperCase() + architectureDiagram.slice(1)} Diagram` : 'System Architecture'}</h3>
          <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${theme.accent}15`, color: theme.accent }}>Mermaid</span>
        </div>
        <div className="p-6">
          {architectureDiagram ? (
            <div className="rounded-xl border p-8 flex flex-col items-center gap-4" style={{ borderColor: theme.borderMain, backgroundColor: theme.bgHover }}>
              <div className="rounded-lg border-2 px-4 py-2 text-sm font-medium" style={{ borderColor: theme.accent, color: theme.accent }}>Next.js Client</div>
              <div className="w-px h-6" style={{ backgroundColor: theme.borderMain }} />
              <div className="rounded-lg border-2 px-4 py-2 text-sm font-medium" style={{ borderColor: theme.successGreen, color: theme.successGreen }}>FastAPI Backend</div>
              <div className="flex gap-4">
                {[['PostgreSQL', theme.warningYellow], ['OpenAI', '#0ea5e9'], ['pgvector', '#a855f7']].map(([label, c]) => (<div key={label} className="flex flex-col items-center"><div className="w-px h-6" style={{ backgroundColor: theme.borderMain }} /><div className="rounded-lg border-2 px-4 py-2 text-sm font-medium" style={{ borderColor: c as string, color: c as string }}>{label}</div></div>))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Layers size={48} style={dimTextStyle} className="mb-3" />
              <p className="text-sm font-semibold mb-1">No diagram yet</p>
              <p className="text-xs mb-4" style={mutedTextStyle}>Generate one from your requirements and stories.</p>
              <button onClick={() => setIsGenerateArchOpen(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}><Sparkles size={14} />Generate diagram</button>
            </div>
          )}
          {architectureDiagram && (<div className="mt-4 flex gap-2"><button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs" style={inputStyle}><Download size={12} />Export SVG</button><button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs" style={inputStyle}><Download size={12} />Export PNG</button></div>)}
        </div>
      </div>
    </div>
  );

  // =========================================================
  // RENDER: ANALYTICS
  // =========================================================
  const renderAnalytics = () => {
    const completed = projectSprints.filter(s => s.status === 'completed');
    const velocity = completed.length ? Math.round(completed.reduce((a, s) => a + s.storyIds.length * 3, 0) / completed.length) : 0;
    const statusGroups = [
      {label:'Backlog',value:projectStories.filter(s=>s.status==='backlog').length,color:'#94a3b8'},
      {label:'To do',value:projectStories.filter(s=>s.status==='todo').length,color:'#3b82f6'},
      {label:'In progress',value:projectStories.filter(s=>s.status==='in_progress').length,color:'#f97316'},
      {label:'Review',value:projectStories.filter(s=>s.status==='review').length,color:'#a855f7'},
      {label:'Done',value:projectStories.filter(s=>s.status==='done').length,color:theme.successGreen},
    ];
    const maxStatus = Math.max(1,...statusGroups.map(x=>x.value));
    const weekly = [0,1,2,3,4,5,6].map((n)=>({label:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][n],value:Math.max(1,Math.round((projectStories.filter(st=>st.status==='done').length)*(0.25+((n*13)%40)/100)))}));
    const maxWeekly=Math.max(1,...weekly.map(x=>x.value));
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6"><div><h1 className="text-2xl font-bold mb-1">Analytics</h1><p style={mutedTextStyle}>Project delivery metrics and workload insights</p><p className="text-[11px] mt-1" style={dimTextStyle}>Current project snapshot · sample metrics are labelled where applicable</p></div><div className="flex items-center gap-2"><span className="text-xs px-3 py-2 rounded-lg border" style={inputStyle}><Calendar size={13} className="inline mr-1.5"/>Current project</span><button onClick={()=>setActiveView('workspace')} className="px-3 py-2 rounded-lg border text-xs" style={inputStyle}>Project workspace</button></div></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Velocity (avg)', value: `${velocity} pts`, hint: 'completed sprint estimate', icon: TrendingUp, color: theme.successGreen },
            { label: 'Cycle time', value: '3.2d', hint: 'illustrative metric', icon: Activity, color: theme.accent },
            { label: 'Escaped defects', value: '2', hint: 'sample metric', icon: AlertTriangle, color: theme.dangerRed },
            { label: 'Completed', value: String(projectStories.filter(s => s.status === 'done').length), hint: 'completed stories', icon: CheckCircle2, color: '#0ea5e9' },
          ].map(s => <div key={s.label} className="rounded-2xl border p-5" style={cardStyle}><div className="flex items-start justify-between"><div><p className="text-xs font-medium" style={mutedTextStyle}>{s.label}</p><p className="mt-2 text-3xl font-semibold">{s.value}</p><p className="mt-1 text-xs" style={mutedTextStyle}>{s.hint}</p></div><div className="p-2 rounded-lg" style={{ backgroundColor: `${s.color}20` }}><s.icon size={18} style={{ color: s.color }} /></div></div></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-2xl border p-5" style={cardStyle}><div className="mb-5"><h2 className="font-semibold">Work distribution</h2><p className="text-xs mt-1" style={mutedTextStyle}>Stories by current workflow status</p></div><div className="space-y-4">{statusGroups.map(g=><div key={g.label}><div className="flex justify-between text-xs mb-1"><span>{g.label}</span><span style={mutedTextStyle}>{g.value}</span></div><div className="h-2.5 rounded-full overflow-hidden" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full transition-all" style={{width:`${g.value/maxStatus*100}%`,backgroundColor:g.color}}/></div></div>)}</div></section>
          <section className="rounded-2xl border p-5" style={cardStyle}><div className="mb-5"><h2 className="font-semibold">Weekly completion trend</h2><p className="text-xs mt-1" style={mutedTextStyle}>Illustrative distribution based on current completion count</p></div><div className="h-44 flex items-end justify-around gap-3 border-b" style={{borderColor:theme.borderMain}}>{weekly.map(d=><div key={d.label} className="flex-1 flex flex-col items-center justify-end gap-2 h-full"><span className="text-[10px]" style={mutedTextStyle}>{d.value}</span><div className="w-full max-w-10 rounded-t-md" style={{height:`${d.value/maxWeekly*72}%`,minHeight:8,backgroundColor:theme.accent}}/><span className="text-[10px] pb-2" style={mutedTextStyle}>{d.label}</span></div>)}</div></section>
        </div>
      </div>
    );
  };

  // =========================================================
  // RENDER: INTEGRATIONS
  // =========================================================
  const renderIntegrations = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="mb-6"><h1 className="text-2xl font-bold mb-1">Integrations</h1><p style={mutedTextStyle}>Connect your delivery tools</p><div className="flex flex-wrap gap-2 mt-3"><span className="text-[11px] px-2.5 py-1 rounded-lg" style={{backgroundColor:`${theme.successGreen}15`,color:theme.successGreen}}>{connectedIntegrations.length} connected</span><span className="text-[11px] px-2.5 py-1 rounded-lg" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>Connection status shown locally</span></div></div>
      <div className="grid gap-4 md:grid-cols-2">
        {INTEGRATION_CATALOG.map(i => {
          const connected = connectedIntegrations.includes(i.name);
          return (
            <div key={i.name} className="rounded-2xl border p-5" style={cardStyle}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${i.color}20` }}><i.icon size={20} style={{ color: i.color }} /></div>
                  <div><p className="text-sm font-semibold">{i.name}</p><p className="text-xs" style={mutedTextStyle}>{i.desc}</p></div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: connected ? `${theme.successGreen}15` : theme.bgHover, color: connected ? theme.successGreen : theme.textMuted }}>{connected ? 'Connected' : 'Not connected'}</span>
              </div>
              <button onClick={() => connected ? handleDisconnectIntegration(i.name) : handleConnectIntegration(i.name)} className="mt-1 px-3 py-1.5 rounded-lg text-xs font-medium" style={connected ? inputStyle : { backgroundColor: theme.accent, color: '#fff' }}>{connected ? 'Disconnect' : 'Connect'}</button>
            </div>
          );
        })}
      </div>
    </div>
  );


  // =========================================================
  // RENDER: SETTINGS
  // =========================================================
  const renderSettings = () => {
    const sections = [
      { id: 'general', label: 'General', icon: Sliders, description: 'Language, time and workspace defaults' },
      { id: 'appearance', label: 'Appearance', icon: Palette, description: 'Theme and layout preferences' },
      { id: 'ai', label: 'AI Configuration', icon: Brain, description: 'Model and response behaviour' },
      { id: 'agents', label: 'Agent Management', icon: Workflow, description: 'Configure your AI team' },
      { id: 'integrations', label: 'Integrations', icon: Plug, description: 'Connected tools and services' },
      { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Choose which updates you receive' },
      { id: 'projects', label: 'Project Defaults', icon: FolderKanban, description: 'Default project and sprint settings' },
      { id: 'security', label: 'Privacy & Security', icon: ShieldCheck, description: 'Data and access controls' },
      { id: 'data', label: 'Data & Storage', icon: Database, description: 'Backups, imports and exports' },
      { id: 'developer', label: 'API & Developer', icon: Code2, description: 'Webhooks and developer tools' },
      { id: 'automation', label: 'Workflow Automation', icon: Zap, description: 'Automate repetitive actions' },
      { id: 'prompts', label: 'Prompt Management', icon: FileText, description: 'Reusable AI instructions' },
      { id: 'logs', label: 'Agent Execution Logs', icon: History, description: 'Review recent agent activity' },
      { id: 'usage', label: 'AI Usage', icon: Activity, description: 'Usage and token estimates' },
      { id: 'features', label: 'Feature Preferences', icon: FlaskConical, description: 'Experimental and beta features' },
      { id: 'about', label: 'About & Support', icon: Info, description: 'Version, help and feedback' },
    ];
    const current = sections.find(x => x.id === settingsTab) || sections[0];
    const field = "mt-1 h-10 w-full rounded-lg border px-3 text-sm outline-none";
    const selectField = (label: string, value: string, setter: (v: string) => void, options: string[]) => (
      <label className="block"><span className="text-xs font-medium" style={mutedTextStyle}>{label}</span><select value={value} onChange={e => setter(e.target.value)} className={field} style={inputStyle}>{options.map(o => <option key={o}>{o}</option>)}</select></label>
    );
    const toggle = (label: string, hint: string, value: boolean, setter: (v: boolean) => void) => (
      <label className="flex items-center justify-between gap-4 border-b py-3 last:border-0" style={borderStyle}><span><span className="block text-sm font-medium">{label}</span><span className="mt-0.5 block text-xs" style={mutedTextStyle}>{hint}</span></span><input type="checkbox" checked={value} onChange={e => setter(e.target.checked)} className="h-4 w-4 accent-blue-600"/></label>
    );
    const card = (title: string, hint: string, children: React.ReactNode) => <section className="rounded-xl border p-5" style={cardStyle}><h3 className="text-sm font-semibold">{title}</h3>{hint && <p className="mt-1 text-xs" style={mutedTextStyle}>{hint}</p>}<div className="mt-4">{children}</div></section>;
    let content: React.ReactNode;
    switch (settingsTab) {
      case 'general':
        content = <div className="grid gap-4 md:grid-cols-2">
          {card('Regional preferences','Set language, timezone and date display.',<div className="space-y-4">{selectField('Language',settingsLanguage,setSettingsLanguage,['English','Hindi'])}{selectField('Timezone',settingsTimezone,setSettingsTimezone,['Asia/Kolkata','UTC','Europe/London','America/New_York'])}{selectField('Date format',settingsDateFormat,setSettingsDateFormat,['DD MMM YYYY','MM/DD/YYYY','YYYY-MM-DD'])}</div>)}
          {card('Workspace behaviour','Choose the default view and layout.',<div className="space-y-4">{selectField('Default landing page',settingsLandingPage,setSettingsLandingPage,['Dashboard','Projects','AI Assistant','Project Workspace'])}{toggle('Compact mode','Reduce spacing in dense project views.',compactMode,setCompactMode)}</div>)}
        </div>; break;
      case 'appearance':
        content = <div className="space-y-4">
          {card('Theme','Choose your preferred appearance.',<div className="grid grid-cols-3 gap-2">{['Light','Dark','System'].map(t=><button key={t} onClick={()=>{setAppearance(t);setFollowSystem(t==='System');}} className="rounded-lg border p-3 text-sm" style={(appearance===t||(t==='System'&&followSystem))?{borderColor:theme.accent,color:theme.accent,backgroundColor:`${theme.accent}12`}:inputStyle}>{t==='Light'?<Sun size={17} className="mx-auto mb-2"/>:t==='Dark'?<Moon size={17} className="mx-auto mb-2"/>:<Monitor size={17} className="mx-auto mb-2"/>}{t}</button>)}</div>)}
          {card('Accent colour','Personalize active controls and highlights.',<div className="flex flex-wrap gap-3">{Object.entries(ACCENT_COLORS).map(([n,c])=><button key={n} title={n} aria-label={`${n} accent`} onClick={()=>setAccentColor(n)} className="h-8 w-8 rounded-full border-2" style={{backgroundColor:c,borderColor:accentColor===n?theme.textMain:'transparent'}}/>)}</div>)}
          {card('Typography','Adjust interface text scale.',<><input type="range" min="0" max="100" value={savedFontSizeScale} onChange={e=>setSavedFontSizeScale(Number(e.target.value))} className="w-full"/><div className="flex justify-between text-xs" style={mutedTextStyle}><span>Compact</span><span>Comfortable</span><span>Large</span></div></>)}
        </div>; break;
      case 'ai':
        content = <div className="space-y-4">
          {card('AI provider & model','Select the model used for assistant requests.',<div className="grid gap-4 md:grid-cols-2">{selectField('Provider',aiProvider,setAiProvider,['OpenAI','Anthropic','Local'])}{selectField('Model',aiModel,setAiModel,['GPT-4o mini','GPT-4o','Claude 3.5 Sonnet','Local model'])}{selectField('Response style',aiResponseStyle,setAiResponseStyle,['Technical','Concise','Detailed','Professional','Beginner-friendly'])}{selectField('Maximum response tokens',aiTokenLimit,setAiTokenLimit,['1000','2000','4000','8000'])}<label className="md:col-span-2 block"><span className="text-xs font-medium" style={mutedTextStyle}>API key</span><input type="password" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Enter key (not stored in browser storage)" className={field} style={inputStyle}/><span className="mt-1 block text-[11px]" style={mutedTextStyle}>Use server-side secret storage before production deployment.</span></label></div>)}
          {card('Generation behaviour','Control the creativity of generated responses.',<><div className="flex justify-between text-sm"><span>Creativity</span><strong>{aiTemperature}%</strong></div><input type="range" min="0" max="100" value={aiTemperature} onChange={e=>setAiTemperature(Number(e.target.value))} className="mt-3 w-full"/></>)}
        </div>; break;
      case 'agents':
        content = <div className="space-y-4">{card('AI agent team','Enable or disable specialist agents.',<div className="divide-y" style={borderStyle}>{AI_AGENTS.map(a=><div key={a.id} className="flex items-center justify-between gap-4 py-3"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{backgroundColor:`${a.color}18`,color:a.color}}><a.icon size={17}/></span><div><p className="text-sm font-medium">{a.label}</p><p className="text-xs" style={mutedTextStyle}>{a.id==='pm'?'Product strategy and prioritization':a.id==='ba'?'Requirements and business analysis':a.id==='arch'?'Architecture and technology decisions':a.id==='sm'?'Sprint planning and delivery':'Quality and acceptance checks'}</p></div></div><input type="checkbox" checked={agentEnabled[a.id]!==false} onChange={e=>setAgentEnabled(prev=>({...prev,[a.id]:e.target.checked}))} className="h-4 w-4 accent-blue-600"/></div>)}</div>)}{card('Agent permissions','Control activity history.',toggle('Execution logs','Keep a local activity trail for agent runs.',agentLogs,setAgentLogs))}</div>; break;
      case 'integrations':
        content = card('Connected services','Manage external tools used by Smart PM.',<div className="grid gap-3 md:grid-cols-2">{INTEGRATION_CATALOG.map(i=><div key={i.name} className="flex items-center justify-between gap-3 rounded-lg border p-3" style={borderStyle}><div className="flex items-center gap-2"><i.icon size={18} style={{color:i.color}}/><div><p className="text-sm font-medium">{i.name}</p><p className="text-[11px]" style={mutedTextStyle}>{i.desc}</p></div></div><button onClick={()=>connectedIntegrations.includes(i.name)?handleDisconnectIntegration(i.name):handleConnectIntegration(i.name)} className="rounded-lg border px-3 py-1.5 text-xs" style={inputStyle}>{connectedIntegrations.includes(i.name)?'Disconnect':'Connect'}</button></div>)}</div>); break;
      case 'notifications':
        content = card('Notification preferences','Select the events that should generate alerts.',<>{toggle('In-app notifications','Show activity alerts in Smart PM.',notifyToast,setNotifyToast)}{toggle('Notification sounds','Play a sound for new alerts.',notifySound,setNotifySound)}{toggle('Sprint deadline reminders','Receive reminders before sprint deadlines.',notifyDeadline,setNotifyDeadline)}{toggle('Email notifications','Requires an email delivery service.',notifyEmail,setNotifyEmail)}{toggle('AI task completed','Notify when an AI agent finishes a task.',notifyAIComplete,setNotifyAIComplete)}{toggle('Task and requirement updates','Notify when project work changes.',notifyTaskUpdates,setNotifyTaskUpdates)}</>); break;
      case 'projects':
        content = <div className="grid gap-4 md:grid-cols-2">{card('Project defaults','Defaults for newly created projects.',<div className="space-y-4">{selectField('Default project template',defaultTemplate,setDefaultTemplate,['Agile Software Project','Product Discovery','Kanban Workflow','Research Project'])}{selectField('Default priority',defaultPriority,setDefaultPriority,['Low','Medium','High','Critical'])}</div>)}{card('Sprint planning','Set your standard sprint workflow.',<div className="space-y-4">{selectField('Sprint duration',sprintDuration,setSprintDuration,['1 week','2 weeks','3 weeks','4 weeks'])}{selectField('Estimation scale',estimationScale,setEstimationScale,['Fibonacci','Modified Fibonacci','T-shirt sizing','Hours'])}</div>)}</div>; break;
      case 'security':
        content = <div className="space-y-4">{card('Account protection','Review security controls.',<>{toggle('Two-factor authentication','Requires a configured authentication provider.',twoFactorEnabled,setTwoFactorEnabled)}<div className="mt-3 rounded-lg p-3 text-xs" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>Security controls become active when an authentication provider is configured.</div></>)}{card('Privacy controls','Understand how this prototype handles data.',<><p className="text-sm">Workspace data is currently stored in this browser.</p><p className="mt-2 text-xs" style={mutedTextStyle}>For production, add server-side access controls, encrypted secrets, audit trails and a data-retention policy.</p></>)}</div>; break;
      case 'data':
        content = <div className="space-y-4">{card('Backup & restore','Export or import your Smart PM workspace.',<div className="flex flex-wrap gap-2"><button onClick={handleExportData} className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-white" style={{backgroundColor:theme.accent}}><Download size={15}/>Export backup</button><button onClick={()=>importFileRef.current?.click()} className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm" style={inputStyle}><Upload size={15}/>Import backup</button></div>)}{card('Workspace storage','Current local prototype data.',<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[{l:'Projects',v:projects.length},{l:'Requirements',v:requirements.length},{l:'Stories',v:userStories.length},{l:'Documents',v:documents.length}].map(x=><div key={x.l} className="rounded-lg p-3" style={{backgroundColor:theme.bgPanel}}><p className="text-xs" style={mutedTextStyle}>{x.l}</p><p className="mt-1 text-xl font-semibold">{x.v}</p></div>)}</div>)}{card('Reset workspace','Remove locally saved data.',<button onClick={handleResetData} className="rounded-lg border px-3 py-2 text-sm" style={{borderColor:theme.dangerRed,color:theme.dangerRed}}>Reset workspace data</button>)}</div>; break;
      case 'developer':
        content = card('API & webhooks','Configure a future event delivery endpoint.',<><label className="block text-xs font-medium" style={mutedTextStyle}>Webhook URL<input value={apiWebhookUrl} onChange={e=>setApiWebhookUrl(e.target.value)} placeholder="https://example.com/webhook" className={field} style={inputStyle}/></label><button onClick={()=>showToast('info','Webhook setup requires a backend endpoint.')} className="mt-3 rounded-lg px-4 py-2 text-sm text-white" style={{backgroundColor:theme.accent}}>Save webhook</button><p className="mt-2 text-xs" style={mutedTextStyle}>Never expose private API keys in client-side code.</p></>); break;
      case 'automation':
        content = card('Workflow automation','Configure rule-based project actions.',<>{toggle('Enable workflow automation','Allow configured triggers to initiate actions.',automationEnabled,setAutomationEnabled)}<div className="mt-3 rounded-lg p-3 text-xs" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>Example: when a requirement is approved, create a draft user story. Execution requires a backend workflow service.</div></>); break;
      case 'prompts':
        content = card('Default assistant instructions','Edit reusable guidance for AI requests.',<><textarea value={customPrompt} onChange={e=>setCustomPrompt(e.target.value)} rows={7} className="w-full rounded-lg border p-3 text-sm" style={inputStyle}/><div className="mt-3 flex justify-end"><button onClick={()=>showToast('success','Prompt updated for this session.')} className="rounded-lg px-4 py-2 text-sm text-white" style={{backgroundColor:theme.accent}}>Save prompt</button></div></>); break;
      case 'logs':
        content = card('Recent agent activity','Sample activity entries for the prototype.',<div className="space-y-3">{[{n:'Product Manager',t:'Reviewed project priorities',d:'Just now',s:'Completed'},{n:'Business Analyst',t:'Prepared requirement suggestions',d:'Today',s:'Completed'},{n:'Software Architect',t:'Architecture review requested',d:'Today',s:'Pending'}].map((x,i)=><div key={i} className="flex items-center justify-between gap-3 border-b pb-3 last:border-0" style={borderStyle}><div><p className="text-sm font-medium">{x.n}</p><p className="text-xs" style={mutedTextStyle}>{x.t} · {x.d}</p></div><span className="rounded-full px-2 py-1 text-[10px]" style={{backgroundColor:theme.bgHover}}>{x.s}</span></div>)}</div>); break;
      case 'usage':
        content = card('AI usage overview','Illustrative values until provider usage data is connected.',<div className="grid gap-3 sm:grid-cols-3">{[{l:'Requests this month',v:'128'},{l:'Estimated tokens',v:'84.2K'},{l:'Enabled agents',v:String(Object.values(agentEnabled).filter(Boolean).length)}].map(x=><div key={x.l} className="rounded-lg p-4" style={{backgroundColor:theme.bgPanel}}><p className="text-xs" style={mutedTextStyle}>{x.l}</p><p className="mt-2 text-2xl font-semibold">{x.v}</p></div>)}</div>); break;
      case 'features':
        content = card('Feature preferences','Opt in to optional product capabilities.',<>{toggle('AI recommendations','Show contextual AI suggestions.',featureFlags.aiSuggestions,v=>setFeatureFlags(p=>({...p,aiSuggestions:v})))}{toggle('Experimental features','Enable features still being evaluated.',featureFlags.experimental,v=>setFeatureFlags(p=>({...p,experimental:v})))}{toggle('Beta analytics','Preview upcoming analytics components.',featureFlags.betaAnalytics,v=>setFeatureFlags(p=>({...p,betaAnalytics:v})))}</>); break;
      default:
        content = card('Smart Product Manager','Product workspace for AI-assisted planning and delivery.',<><p className="text-sm">Version 1.0.0 · Prototype</p><p className="mt-2 text-xs" style={mutedTextStyle}>Review project documentation or contact your product team for support.</p><button onClick={()=>showToast('info','Connect a support service to receive feedback.')} className="mt-3 rounded-lg border px-3 py-2 text-sm" style={inputStyle}>Send feedback</button></>);
    }
    return <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6"><div className="mx-auto max-w-7xl">
      <div className="mb-6"><h1 className="text-2xl font-bold">Settings</h1><p className="mt-1 text-sm" style={mutedTextStyle}>Configure Smart PM to match your team's workflow.</p></div>
      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border p-2" style={cardStyle}><p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider" style={dimTextStyle}>Preferences & controls</p><nav className="grid grid-cols-2 gap-1 lg:grid-cols-1">{sections.map(item=><button key={item.id} onClick={()=>setSettingsTab(item.id)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs" style={{backgroundColor:settingsTab===item.id?`${theme.accent}14`:'transparent',color:settingsTab===item.id?theme.accent:theme.textSecondary}}><item.icon size={15}/><span>{item.label}</span></button>)}</nav></aside>
        <div className="min-w-0 space-y-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{backgroundColor:`${theme.accent}16`,color:theme.accent}}><current.icon size={19}/></div><div><h2 className="text-lg font-semibold">{current.label}</h2><p className="text-xs" style={mutedTextStyle}>{current.description}</p></div></div>{content}<div className="flex justify-end"><button onClick={()=>showToast('success',`${current.label} preferences updated`)} className="rounded-lg px-4 py-2 text-sm font-medium text-white" style={{backgroundColor:theme.accent}}><Save size={14} className="mr-2 inline"/>Save changes</button></div></div>
      </div>
    </div></div>;
  };

  // =========================================================
  // RENDER: ACCOUNT
  // =========================================================
  const renderAccount = () => (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1">Account</h1>
          <p style={mutedTextStyle}>Manage your profile, sign-in details, preferences and notifications.</p>
        </div>

        <div className="rounded-xl border p-4 mb-5 flex flex-wrap items-center justify-between gap-3" style={cardStyle}><div><p className="text-sm font-semibold">Account overview</p><p className="text-xs mt-1" style={mutedTextStyle}>Profile details, sign-in security and workspace preferences</p></div><div className="flex gap-2"><span className="text-[11px] px-2.5 py-1 rounded-lg" style={{backgroundColor:`${theme.successGreen}15`,color:theme.successGreen}}>Profile editable</span><span className="text-[11px] px-2.5 py-1 rounded-lg" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>Auth provider pending</span></div></div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
          <div className="space-y-5">
            {/* Profile */}
            <section className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}><User size={19} /></div>
                <div><h2 className="font-semibold text-sm">Profile information</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Your personal details and workspace identity</p></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Full name</label><input value={profileName} onChange={e => setProfileName(e.target.value)} autoComplete="name" className="h-10 w-full rounded-lg border px-3 text-sm mt-1 outline-none focus:ring-2 focus:ring-blue-500/30" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Role</label><input value={profileRole} onChange={e => setProfileRole(e.target.value)} className="h-10 w-full rounded-lg border px-3 text-sm mt-1 outline-none focus:ring-2 focus:ring-blue-500/30" style={inputStyle} /></div>
              </div>
              <div className="mt-4"><label className="text-xs font-medium" style={mutedTextStyle}>Email address</label><div className="relative mt-1"><Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={dimTextStyle} /><input type="email" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className="h-10 w-full rounded-lg border pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500/30" style={inputStyle} /></div><p className="text-[11px] mt-1.5" style={dimTextStyle}>Use an address you can access for account updates.</p></div>
              <div className="flex justify-end mt-5"><button onClick={() => showToast('success', 'Profile details saved locally')} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Save profile</button></div>
            </section>

            {/* Password */}
            <section className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}><KeyRound size={19} /></div>
                <div><h2 className="font-semibold text-sm">Password</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Update your sign-in password</p></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className="text-xs font-medium" style={mutedTextStyle}>Current password</label><input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} autoComplete="current-password" className="h-10 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>New password</label><input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} autoComplete="new-password" className="h-10 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Confirm new password</label><input type="password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} autoComplete="new-password" className="h-10 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              </div>
              <div className="flex justify-end mt-4"><button onClick={() => { if (!currentPassword || !newPassword || !confirmNewPassword) return showToast('error', 'Complete all password fields'); if (newPassword !== confirmNewPassword) return showToast('error', 'New passwords do not match'); showToast('info', 'Password changes require an authentication provider.'); }} className="px-4 py-2 rounded-lg border text-sm font-medium" style={inputStyle}>Update password</button></div>
              <p className="text-[11px] mt-3" style={dimTextStyle}>Password updates are a UI placeholder until authentication is connected. Passwords are not saved in browser storage.</p>
            </section>

            {/* Security */}
            <section className="rounded-2xl border p-5 sm:p-6" style={cardStyle}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}><ShieldCheck size={19} /></div>
                <div><h2 className="font-semibold text-sm">Security</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Review account protection options</p></div>
              </div>
              <label className="flex items-center justify-between gap-4 rounded-xl border p-3" style={{ borderColor: theme.borderMain }}>
                <span><span className="block text-sm font-medium">Two-factor authentication</span><span className="block text-xs mt-0.5" style={mutedTextStyle}>Add another verification step at sign-in</span></span>
                <input type="checkbox" checked={twoFactorEnabled} onChange={e => setTwoFactorEnabled(e.target.checked)} aria-label="Enable two-factor authentication" className="h-4 w-4 accent-blue-600" />
              </label>
              <div className="mt-3 rounded-lg p-3 text-xs" style={{ backgroundColor: theme.bgHover, color: theme.textMuted }}>Security controls become active when an authentication provider is configured.</div>
            </section>
          </div>

          <div className="space-y-5">
            {/* Preferences */}
            <section className="rounded-2xl border p-5" style={cardStyle}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}><Palette size={17} /></div>
                <div><h2 className="font-semibold text-sm">Preferences</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Personalize your workspace</p></div>
              </div>
              <label className="text-xs font-medium block mb-2" style={mutedTextStyle}>Appearance</label>
              <div className="grid grid-cols-3 gap-2 mb-4">{['Light', 'Dark', 'System'].map(t => <button key={t} onClick={() => { setAppearance(t); setFollowSystem(t === 'System'); }} className="rounded-lg border py-2 text-xs font-medium" style={(appearance === t || (t === 'System' && followSystem)) ? { borderColor: theme.accent, backgroundColor: `${theme.accent}10`, color: theme.accent } : { borderColor: theme.borderMain, color: theme.textMuted }}>{t}</button>)}</div>
              <label className="text-xs font-medium block mb-2" style={mutedTextStyle}>Accent color</label>
              <div className="flex flex-wrap gap-2">{Object.entries(ACCENT_COLORS).map(([name, color]) => <button key={name} onClick={() => setAccentColor(name)} title={name} aria-label={`${name} accent color`} aria-pressed={accentColor === name} className="h-7 w-7 rounded-full border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ backgroundColor: color, borderColor: accentColor === name ? theme.textMain : 'transparent' }} />)}</div>
            </section>

            {/* Notifications */}
            <section className="rounded-2xl border p-5" style={cardStyle}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${theme.accent}16`, color: theme.accent }}><Bell size={17} /></div>
                <div><h2 className="font-semibold text-sm">Notifications</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Choose what updates you receive</p></div>
              </div>
              {[
                { label: 'In-app notifications', hint: 'Show status and activity alerts', value: notifyToast, set: setNotifyToast },
                { label: 'Notification sounds', hint: 'Play a sound for new alerts', value: notifySound, set: setNotifySound },
                { label: 'Sprint deadline reminders', hint: 'Get notified about upcoming deadlines', value: notifyDeadline, set: setNotifyDeadline },
              ].map(item => <label key={item.label} className="flex items-center justify-between gap-3 py-3 border-b last:border-0" style={{ borderColor: theme.borderMain }}><span><span className="block text-sm font-medium">{item.label}</span><span className="block text-xs mt-0.5" style={mutedTextStyle}>{item.hint}</span></span><input type="checkbox" checked={item.value} onChange={e => item.set(e.target.checked)} aria-label={item.label} className="h-4 w-4 accent-blue-600" /></label>)}
            </section>

            {/* Sign out */}
            <section className="rounded-2xl border p-5" style={cardStyle}>
              <h2 className="font-semibold text-sm mb-1">Sign out</h2>
              <p className="text-xs mb-4" style={mutedTextStyle}>End your current account session on this device.</p>
              <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium" style={{ borderColor: `${theme.dangerRed}55`, color: theme.dangerRed }}><LogOut size={15} />Log out</button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );

  // =========================================================
  // ROUTE CONTENT
  // =========================================================
  const renderWorkspaceOverview = () => {
    const project = activeProject;
    if (!project) return <div className="p-8 text-center"><p className="text-sm" style={mutedTextStyle}>Select a project to open its workspace.</p></div>;

    const stories = projectStories;
    const done = stories.filter(st => st.status === 'done').length;
    const openStories = stories.filter(st => st.status !== 'done');
    const active = projectSprints.find(sp => sp.status === 'active');
    const completedRequirements = projectRequirements.filter(req => req.status === 'implemented' || req.status === 'approved').length;
    const pendingReqs = projectRequirements.filter(req => req.status === 'draft' || req.status === 'review');
    const unassignedHigh = stories.filter(st => st.priority === 'high' && st.status !== 'done' && !st.assignee);
    const workload = teamWorkload.filter(member => member.pts > 0);
    const upcomingMilestones = projectRoadmapItems.filter(item => item.status !== 'completed').sort((a, b) => a.endDate.localeCompare(b.endDate)).slice(0, 4);
    const activeSprintRemaining = active ? stories.filter(st => active.storyIds.includes(st.id) && st.status !== 'done').length : 0;
    const advisor = unassignedHigh.length
      ? { title: 'Assign owners to high-priority work', detail: `${unassignedHigh.length} high-priority ${unassignedHigh.length === 1 ? 'story has' : 'stories have'} no assignee. Assigning an owner makes accountability clearer.`, action: () => setWorkspaceTab('backlog'), label: 'Review backlog', tone: theme.dangerRed }
      : pendingReqs.length
        ? { title: 'Clear the requirements review queue', detail: `${pendingReqs.length} requirement${pendingReqs.length === 1 ? ' is' : 's are'} still in draft or review. Approve or refine them before implementation.`, action: () => setWorkspaceTab('requirements'), label: 'Review requirements', tone: theme.warningYellow }
        : active && activeSprintRemaining > 0
          ? { title: 'Keep the active sprint moving', detail: `${activeSprintRemaining} sprint ${activeSprintRemaining === 1 ? 'story remains' : 'stories remain'} unfinished. Check blockers and update story status.`, action: () => setWorkspaceTab('sprints'), label: 'Open sprint board', tone: theme.accent }
          : upcomingMilestones.length
            ? { title: 'Review the next roadmap milestone', detail: `${upcomingMilestones[0].title} is the next initiative currently scheduled to finish. Confirm its owner, progress and dependencies.`, action: () => setWorkspaceTab('roadmap'), label: 'View roadmap', tone: theme.accent }
            : { title: 'Project workspace is clear', detail: 'No immediate backlog or requirements action was detected from the available project data.', action: () => setWorkspaceTab('analytics'), label: 'View analytics', tone: theme.successGreen };

    const widgetOptions = [
      { key: 'health', label: 'Project health' },
      { key: 'advisor', label: 'Project advisor' },
      { key: 'workload', label: 'Team workload' },
      { key: 'milestones', label: 'Milestones & releases' },
      { key: 'activity', label: 'Recent activity' },
      { key: 'techStack', label: 'Technology stack' },
    ] as const;

    return (
      <div className="spm-page-content flex-1 overflow-y-auto p-3 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={accentStyle}>Project command center</p>
            <h2 className="text-xl font-bold mt-1">Overview</h2>
            <p className="text-sm mt-1" style={mutedTextStyle}>A consolidated view of delivery, risks, team workload and upcoming milestones.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button onClick={() => setIsDashboardCustomizeOpen(v => !v)} className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm" style={inputStyle}><Sliders size={14}/>Customize</button>
              {isDashboardCustomizeOpen && <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border p-3 shadow-xl space-y-3" style={cardStyle}>
                <p className="text-xs font-semibold">Overview widgets</p>
                {widgetOptions.map(item => <label key={item.key} className="flex items-center justify-between gap-3 text-xs cursor-pointer"><span>{item.label}</span><input type="checkbox" checked={workspaceOverviewWidgets[item.key]} onChange={e => setWorkspaceOverviewWidgets(v => ({ ...v, [item.key]: e.target.checked }))}/></label>)}
              </div>}
            </div>
            <button onClick={handleExportProjectSummary} className="flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium" style={inputStyle}><Download size={14}/>Export summary</button>
            <button onClick={() => setIsNewRequirementModalOpen(true)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white" style={{backgroundColor:theme.accent}}><Plus size={14}/>Add requirement</button>
          </div>
        </div>

        <section className="grid grid-cols-2 xl:grid-cols-5 gap-3">
          {[
            { label: 'Health score', value: `${projectHealth.score}/100`, detail: `${projectHealth.riskLevel} delivery risk`, icon: Activity, tone: projectHealth.riskLevel === 'high' ? theme.dangerRed : projectHealth.riskLevel === 'medium' ? theme.warningYellow : theme.successGreen },
            { label: 'Project progress', value: `${project.progress}%`, detail: 'Overall completion', icon: Target, tone: project.color },
            { label: 'Requirements', value: projectRequirements.length, detail: `${pendingReqs.length} need review`, icon: ClipboardList, tone: theme.accent },
            { label: 'Open stories', value: openStories.length, detail: `${done} completed`, icon: CheckCircle2, tone: theme.warningYellow },
            { label: 'Team members', value: project.members, detail: 'Project contributors', icon: Users, tone: '#8b5cf6' },
          ].map(metric => <div key={metric.label} className="rounded-xl border p-4 min-w-0" style={cardStyle}>
            <div className="flex items-center justify-between gap-2"><span className="text-xs font-medium" style={mutedTextStyle}>{metric.label}</span><span className="p-1.5 rounded-lg" style={{backgroundColor:`${metric.tone}18`,color:metric.tone}}><metric.icon size={15}/></span></div>
            <div className="text-2xl font-bold mt-2 tabular-nums">{metric.value}</div>
            <div className="text-[11px] mt-1 capitalize" style={mutedTextStyle}>{metric.detail}</div>
          </div>)}
        </section>

        {workspaceOverviewWidgets.health && <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="rounded-2xl border p-5 xl:col-span-2" style={cardStyle}>
            <div className="flex items-start justify-between gap-3 mb-4"><div><h3 className="font-semibold">Delivery progress</h3><p className="text-xs mt-1" style={mutedTextStyle}>Story status distribution and project completion</p></div><button onClick={() => setWorkspaceTab('analytics')} className="text-xs font-medium" style={accentStyle}>View analytics <ArrowUpRight size={12} className="inline"/></button></div>
            <div className="flex items-center justify-between mb-2"><span className="text-sm font-medium">Overall project progress</span><strong className="text-lg" style={{color:project.color}}>{project.progress}%</strong></div>
            <div className="h-3 rounded-full overflow-hidden mb-4" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full transition-all" style={{width:`${Math.max(0,Math.min(100,project.progress))}%`,backgroundColor:project.color}}/></div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                {label:'Backlog',value:stories.filter(st=>st.status==='backlog').length,color:theme.textMuted},
                {label:'To do',value:stories.filter(st=>st.status==='todo').length,color:'#3b82f6'},
                {label:'In progress',value:stories.filter(st=>st.status==='in_progress').length,color:'#f97316'},
                {label:'Review',value:stories.filter(st=>st.status==='review').length,color:'#a855f7'},
                {label:'Done',value:done,color:theme.successGreen},
              ].map(item=><div key={item.label} className="rounded-lg p-3" style={{backgroundColor:theme.bgPanel}}><div className="text-xl font-bold" style={{color:item.color}}>{item.value}</div><div className="text-[11px]" style={mutedTextStyle}>{item.label}</div></div>)}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-xs" style={mutedTextStyle}><span>{completedRequirements} approved / implemented requirements</span><span>{stories.reduce((sum, story) => sum + story.storyPoints, 0)} total story points</span><span>{projectSprints.length} sprints planned</span></div>
          </div>
          <div className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Active sprint</h3><span className="text-[10px] px-2 py-1 rounded-full" style={{backgroundColor:active?`${theme.successGreen}18`:theme.bgHover,color:active?theme.successGreen:theme.textMuted}}>{active?'Active':'Not started'}</span></div>
            {active ? <><p className="text-sm font-semibold">{active.name}</p><p className="text-xs mt-1 mb-4" style={mutedTextStyle}>{active.goal || 'No sprint goal added'}</p><div className="flex justify-between text-xs mb-1" style={mutedTextStyle}><span>Stories completed</span><strong>{active.storyIds.filter(id=>stories.find(st=>st.id===id)?.status==='done').length}/{active.storyIds.length}</strong></div><div className="h-2 rounded-full overflow-hidden mb-4" style={{backgroundColor:theme.bgHover}}><div className="h-full" style={{width:`${active.storyIds.length ? active.storyIds.filter(id=>stories.find(st=>st.id===id)?.status==='done').length/active.storyIds.length*100 : 0}%`,backgroundColor:theme.successGreen}}/></div><button onClick={()=>setWorkspaceTab('sprints')} className="text-xs font-medium" style={accentStyle}>Open sprint board <ArrowRight size={12} className="inline"/></button></> : <><p className="text-sm mb-3" style={mutedTextStyle}>No active sprint for this project.</p><button onClick={()=>setIsNewSprintModalOpen(true)} className="text-xs font-medium" style={accentStyle}>Create sprint</button></>}
          </div>
        </section>}

        {workspaceOverviewWidgets.advisor && <section className="rounded-2xl border p-5" style={{...cardStyle,borderLeft:`4px solid ${advisor.tone}`}}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0"><span className="p-2 rounded-xl shrink-0" style={{backgroundColor:`${advisor.tone}18`,color:advisor.tone}}><Sparkles size={18}/></span><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">Project Advisor</h3><span className="text-[10px] px-2 py-1 rounded-full" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>Rule-based insight</span></div><p className="text-sm font-medium mt-2">{advisor.title}</p><p className="text-xs mt-1 leading-relaxed" style={mutedTextStyle}>{advisor.detail}</p></div></div>
            <button onClick={advisor.action} className="shrink-0 px-4 py-2 rounded-lg text-xs font-medium text-white" style={{backgroundColor:theme.accent}}>{advisor.label} <ArrowRight size={12} className="inline"/></button>
          </div>
        </section>}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {workspaceOverviewWidgets.workload && <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-4"><div><h3 className="font-semibold">Team workload</h3><p className="text-xs mt-1" style={mutedTextStyle}>Unfinished story points assigned to each listed contributor</p></div><button onClick={() => setActiveView('team')} className="text-xs" style={accentStyle}>Team view</button></div>
            {workload.length ? <div className="space-y-4">{workload.map(member=><div key={member.name}><div className="flex items-center justify-between gap-2 text-xs mb-1.5"><span className="font-medium">{member.name} <span style={mutedTextStyle}>· {member.role}</span></span><span className="tabular-nums" style={{color:member.over?theme.dangerRed:theme.textMuted}}>{member.pts}/{member.cap} pts{member.over?' · Over capacity':''}</span></div><div className="h-2 rounded-full overflow-hidden" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full" style={{width:`${Math.min(100,member.pts/member.cap*100)}%`,backgroundColor:member.over?theme.dangerRed:theme.accent}}/></div></div>)}</div> : <p className="text-sm py-5 text-center" style={mutedTextStyle}>No assigned open stories yet.</p>}
          </section>}

          {workspaceOverviewWidgets.milestones && <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-4"><div><h3 className="font-semibold">Milestones & releases</h3><p className="text-xs mt-1" style={mutedTextStyle}>Upcoming roadmap initiatives</p></div><button onClick={() => setWorkspaceTab('roadmap')} className="text-xs" style={accentStyle}>Open roadmap</button></div>
            {upcomingMilestones.length ? <div className="space-y-3">{upcomingMilestones.map(item=><div key={item.id} className="flex items-start gap-3"><span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{backgroundColor:item.status==='at_risk'||item.status==='delayed'?theme.dangerRed:item.status==='on_track'?theme.successGreen:theme.textMuted}}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-medium truncate">{item.title}</p><span className="text-[10px] capitalize" style={mutedTextStyle}>{item.status.replace('_',' ')}</span></div><p className="text-[11px] mt-0.5" style={mutedTextStyle}>{item.release || 'Unassigned release'} · Target {formatDisplayDate(item.endDate)}</p><div className="h-1.5 rounded-full overflow-hidden mt-2" style={{backgroundColor:theme.bgHover}}><div className="h-full" style={{width:`${Math.max(0,Math.min(100,item.progress))}%`,backgroundColor:theme.accent}}/></div></div></div>)}</div> : <p className="text-sm py-5 text-center" style={mutedTextStyle}>No upcoming roadmap initiatives. Add a milestone to your roadmap.</p>}
          </section>}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {workspaceOverviewWidgets.activity && <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><div><h3 className="font-semibold">Recent activity snapshot</h3><p className="text-xs mt-1" style={mutedTextStyle}>Highlights derived from the current project records</p></div><History size={16} style={dimTextStyle}/></div>
            {recentActivity.length ? <div className="space-y-3">{recentActivity.map((item,index)=><div key={`${item.text}-${index}`} className="flex items-start gap-3"><span className="p-2 rounded-lg" style={{backgroundColor:`${item.color}18`,color:item.color}}><item.icon size={14}/></span><div className="min-w-0"><p className="text-sm">{item.text}</p><p className="text-[11px] mt-0.5" style={dimTextStyle}>{item.time}</p></div></div>)}</div> : <p className="text-sm py-5 text-center" style={mutedTextStyle}>Activity will appear here as project work progresses.</p>}
          </section>}

          {workspaceOverviewWidgets.techStack && <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Technology stack</h3><Code2 size={16} style={dimTextStyle}/></div>
            <div className="flex flex-wrap gap-2">{project.techStack.length ? project.techStack.map(tech=><span key={tech} className="text-xs px-3 py-1.5 rounded-lg border" style={{backgroundColor:theme.bgPanel,borderColor:theme.borderMain}}>{tech}</span>) : <p className="text-sm" style={mutedTextStyle}>No technologies specified.</p>}</div>
          </section>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Requirements snapshot</h3><button onClick={() => setWorkspaceTab('requirements')} className="text-xs" style={accentStyle}>View all</button></div>
            {projectRequirements.slice(0,4).map(req=><div key={req.id} className="flex items-center justify-between gap-2 py-2 border-t" style={borderStyle}><span className="text-sm truncate">{req.title}</span><span className="text-[10px] capitalize px-2 py-1 rounded-full" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>{req.status}</span></div>)}
            {projectRequirements.length===0&&<p className="text-xs py-3" style={mutedTextStyle}>No requirements yet. Add the first requirement to define project scope.</p>}
          </section>
          <section className="rounded-2xl border p-5" style={cardStyle}>
            <div className="flex items-center justify-between mb-3"><h3 className="font-semibold">Backlog snapshot</h3><button onClick={() => setWorkspaceTab('backlog')} className="text-xs" style={accentStyle}>Open backlog</button></div>
            {stories.slice(0,4).map(st=><div key={st.id} className="flex items-center justify-between gap-2 py-2 border-t" style={borderStyle}><span className="text-sm truncate">{st.title}</span><span className="text-[10px] capitalize" style={mutedTextStyle}>{st.status.replace('_',' ')}</span></div>)}
            {stories.length===0&&<p className="text-xs py-3" style={mutedTextStyle}>No stories added yet.</p>}
          </section>
        </div>
      </div>
    );
  };

  const renderWorkspacePlanning = () => {
    const initiatives = projectRoadmapItems.slice().sort((a,b) => a.startDate.localeCompare(b.startDate));
    const sprintRows = projectSprints.slice().sort((a,b) => a.startDate.localeCompare(b.startDate));
    return <div className="spm-page-content flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
      <div><h2 className="text-xl font-bold">Planning & execution</h2><p className="text-sm mt-1" style={mutedTextStyle}>Coordinate project phases, sprint commitments and delivery dependencies.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[{label:'Roadmap initiatives',value:initiatives.length,icon:MapIcon},{label:'Planned sprints',value:sprintRows.length,icon:Kanban},{label:'Open stories',value:projectStories.filter(st=>st.status!=='done').length,icon:ListChecks}].map(k=><div key={k.label} className="rounded-xl border p-4" style={cardStyle}><div className="flex justify-between"><span className="text-xs" style={mutedTextStyle}>{k.label}</span><k.icon size={16} style={accentStyle}/></div><div className="text-2xl font-bold mt-2">{k.value}</div></div>)}
      </div>
      <section className="rounded-2xl border p-5" style={cardStyle}><div className="flex items-center justify-between gap-3 mb-4"><div><h3 className="font-semibold">Project phases & deliverables</h3><p className="text-xs mt-1" style={mutedTextStyle}>Derived from the project roadmap</p></div><button onClick={()=>setWorkspaceTab('roadmap')} className="text-xs font-medium" style={accentStyle}>Manage roadmap <ArrowRight size={12} className="inline"/></button></div>
        {initiatives.length ? <div className="space-y-4">{initiatives.map((item,index)=><div key={item.id} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3"><div className="flex flex-col items-center"><span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold" style={{backgroundColor:`${theme.accent}18`,color:theme.accent}}>{index+1}</span>{index!==initiatives.length-1&&<span className="w-px flex-1 min-h-8" style={{backgroundColor:theme.borderMain}}/>}</div><div className="pb-3 min-w-0"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold">{item.title}</p><span className="text-[10px] capitalize px-2 py-1 rounded-full" style={{backgroundColor:theme.bgHover,color:theme.textMuted}}>{item.status.replace('_',' ')}</span></div><p className="text-xs mt-1" style={mutedTextStyle}>{item.description || 'No phase description provided.'}</p><div className="flex flex-wrap gap-3 text-[11px] mt-2" style={mutedTextStyle}><span>{formatDisplayDate(item.startDate)} – {formatDisplayDate(item.endDate)}</span><span>Owner: {item.owner || 'Unassigned'}</span><span>{item.release || 'No release'}</span></div><div className="h-1.5 rounded-full overflow-hidden mt-2" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full" style={{width:`${Math.max(0,Math.min(100,item.progress))}%`,backgroundColor:theme.accent}}/></div></div></div>)}</div> : <p className="text-sm" style={mutedTextStyle}>No roadmap phases yet. Add initiatives in Roadmap to build your delivery plan.</p>}
      </section>
      <section className="rounded-2xl border p-5" style={cardStyle}><div className="flex items-center justify-between mb-3"><div><h3 className="font-semibold">Sprint schedule</h3><p className="text-xs mt-1" style={mutedTextStyle}>Sprint dates, goals and execution state</p></div><button onClick={()=>setIsNewSprintModalOpen(true)} className="text-xs px-3 py-2 rounded-lg text-white" style={{backgroundColor:theme.accent}}><Plus size={13} className="inline"/> New sprint</button></div>
        {sprintRows.length ? <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs" style={mutedTextStyle}><th className="py-2 pr-3">Sprint</th><th className="py-2 pr-3">Schedule</th><th className="py-2 pr-3">Stories</th><th className="py-2">Status</th></tr></thead><tbody>{sprintRows.map(sp=><tr key={sp.id} className="border-t" style={borderStyle}><td className="py-3 pr-3"><p className="font-medium">{sp.name}</p><p className="text-xs mt-1" style={mutedTextStyle}>{sp.goal}</p></td><td className="py-3 pr-3 text-xs whitespace-nowrap" style={mutedTextStyle}>{formatDisplayDate(sp.startDate)} – {formatDisplayDate(sp.endDate)}</td><td className="py-3 pr-3">{sp.storyIds.length}</td><td className="py-3"><span className="text-xs capitalize">{sp.status}</span></td></tr>)}</tbody></table></div> : <p className="text-sm" style={mutedTextStyle}>No sprints planned yet.</p>}
      </section>
    </div>;
  };

  const renderWorkspaceRisks = () => {
    const risks = projectRisks.filter(r=>r.projectId===activeProjectId);
    const decisions = projectDecisions.filter(d=>d.projectId===activeProjectId);
    const addRisk = () => { if(!riskForm.title.trim()) return showToast('error','Risk title is required'); setProjectRisks(prev=>[{...riskForm,id:`risk-${Date.now()}`,projectId:activeProjectId,status:'open'},...prev]); setRiskForm({title:'',description:'',owner:'',probability:'medium',impact:'medium',mitigation:''}); showToast('success','Risk added'); };
    const addDecision = () => { if(!decisionForm.title.trim()||!decisionForm.decision.trim()) return showToast('error','Decision title and outcome are required'); setProjectDecisions(prev=>[{...decisionForm,id:`decision-${Date.now()}`,projectId:activeProjectId,createdAt:new Date().toISOString().slice(0,10)},...prev]); setDecisionForm({title:'',decision:'',owner:''}); showToast('success','Decision recorded'); };
    const riskScore = (r:ProjectRisk) => ({low:1,medium:2,high:3}[r.probability] * {low:1,medium:2,high:3}[r.impact]);
    return <div className="spm-page-content flex-1 overflow-y-auto p-4 sm:p-6 space-y-5"><div><h2 className="text-xl font-bold">Risks & decisions</h2><p className="text-sm mt-1" style={mutedTextStyle}>Record delivery threats, mitigation ownership and important project decisions.</p></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[{label:'Open risks',value:risks.filter(r=>r.status!=='resolved').length},{label:'Critical risks',value:risks.filter(r=>riskScore(r)>=6&&r.status!=='resolved').length},{label:'Mitigating',value:risks.filter(r=>r.status==='mitigating').length},{label:'Decisions logged',value:decisions.length}].map(x=><div key={x.label} className="rounded-xl border p-4" style={cardStyle}><p className="text-xs" style={mutedTextStyle}>{x.label}</p><p className="text-2xl font-bold mt-2">{x.value}</p></div>)}</div>
      <section className="rounded-2xl border p-5" style={cardStyle}><h3 className="font-semibold mb-3">Add a project risk</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-3"><input value={riskForm.title} onChange={e=>setRiskForm(v=>({...v,title:e.target.value}))} placeholder="Risk title" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><input value={riskForm.owner} onChange={e=>setRiskForm(v=>({...v,owner:e.target.value}))} placeholder="Owner" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><input value={riskForm.description} onChange={e=>setRiskForm(v=>({...v,description:e.target.value}))} placeholder="Description" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><input value={riskForm.mitigation} onChange={e=>setRiskForm(v=>({...v,mitigation:e.target.value}))} placeholder="Mitigation plan" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><label className="text-xs" style={mutedTextStyle}>Probability<select value={riskForm.probability} onChange={e=>setRiskForm(v=>({...v,probability:e.target.value as ProjectRisk['probability']}))} className="block w-full mt-1 rounded-lg border px-3 py-2 text-sm" style={inputStyle}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label className="text-xs" style={mutedTextStyle}>Impact<select value={riskForm.impact} onChange={e=>setRiskForm(v=>({...v,impact:e.target.value as ProjectRisk['impact']}))} className="block w-full mt-1 rounded-lg border px-3 py-2 text-sm" style={inputStyle}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label></div><div className="flex justify-end mt-3"><button onClick={addRisk} className="px-4 py-2 rounded-lg text-white text-sm" style={{backgroundColor:theme.accent}}>Add risk</button></div></section>
      <section className="rounded-2xl border p-5" style={cardStyle}><div className="flex items-center justify-between gap-2 mb-3"><h3 className="font-semibold">Risk register</h3><span className="text-xs" style={mutedTextStyle}>{risks.length} records</span></div>{risks.length ? <div className="space-y-3">{risks.map(r=><div key={r.id} className="rounded-xl border p-4" style={{borderColor:theme.borderMain,backgroundColor:theme.bgPanel}}><div className="flex flex-wrap justify-between gap-2"><div><p className="text-sm font-semibold">{r.title}</p><p className="text-xs mt-1" style={mutedTextStyle}>{r.description}</p></div><span className="text-[10px] uppercase font-semibold px-2 py-1 rounded-full" style={{backgroundColor:riskScore(r)>=6?`${theme.dangerRed}18`:riskScore(r)>=3?`${theme.warningYellow}20`:`${theme.successGreen}18`,color:riskScore(r)>=6?theme.dangerRed:riskScore(r)>=3?'#a16207':theme.successGreen}}>{riskScore(r)>=6?'High exposure':riskScore(r)>=3?'Moderate':'Low'}</span></div><div className="flex flex-wrap gap-3 items-center mt-3 text-xs" style={mutedTextStyle}><span>Owner: {r.owner||'Unassigned'}</span><span>Probability: {r.probability}</span><span>Impact: {r.impact}</span><span>Mitigation: {r.mitigation||'Not defined'}</span></div><div className="flex flex-wrap items-center justify-between gap-2 mt-3"><select value={r.status} onChange={e=>setProjectRisks(prev=>prev.map(x=>x.id===r.id?{...x,status:e.target.value as ProjectRisk['status']}:x))} className="rounded-lg border px-2 py-1.5 text-xs" style={inputStyle}><option value="open">Open</option><option value="mitigating">Mitigating</option><option value="resolved">Resolved</option></select><button onClick={()=>confirmAction('Delete risk','Remove this risk record?',()=>setProjectRisks(prev=>prev.filter(x=>x.id!==r.id)))} className="text-xs" style={{color:theme.dangerRed}}>Delete</button></div></div>)}</div> : <p className="text-sm" style={mutedTextStyle}>No risks recorded for this project.</p>}</section>
      <section className="rounded-2xl border p-5" style={cardStyle}><h3 className="font-semibold mb-3">Decision log</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-3"><input value={decisionForm.title} onChange={e=>setDecisionForm(v=>({...v,title:e.target.value}))} placeholder="Decision title" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><input value={decisionForm.decision} onChange={e=>setDecisionForm(v=>({...v,decision:e.target.value}))} placeholder="Decision and rationale" className="rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><div className="flex gap-2"><input value={decisionForm.owner} onChange={e=>setDecisionForm(v=>({...v,owner:e.target.value}))} placeholder="Owner" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" style={inputStyle}/><button onClick={addDecision} className="px-3 rounded-lg text-white text-xs" style={{backgroundColor:theme.accent}}>Log</button></div></div><div className="mt-4 space-y-2">{decisions.map(d=><div key={d.id} className="flex items-start justify-between gap-3 border-t pt-3" style={borderStyle}><div><p className="text-sm font-medium">{d.title}</p><p className="text-xs mt-1" style={mutedTextStyle}>{d.decision}</p><p className="text-[10px] mt-1" style={dimTextStyle}>{d.owner||'Owner not assigned'} · {formatDisplayDate(d.createdAt)}</p></div><button onClick={()=>confirmAction('Delete decision','Remove this decision entry?',()=>setProjectDecisions(prev=>prev.filter(x=>x.id!==d.id)))} className="text-xs" style={{color:theme.dangerRed}}>Delete</button></div>)}{!decisions.length&&<p className="text-xs" style={mutedTextStyle}>No decisions logged yet.</p>}</div></section>
    </div>;
  };

  const renderWorkspaceTeam = () => <div className="spm-page-content flex-1 overflow-y-auto p-4 sm:p-6 space-y-5"><div><h2 className="text-xl font-bold">Team & workload</h2><p className="text-sm mt-1" style={mutedTextStyle}>Review contributor assignments and workload distribution for this project.</p></div><div className="grid grid-cols-1 sm:grid-cols-3 gap-3">{[{label:'Contributors',value:teamWorkload.length},{label:'Over capacity',value:teamWorkload.filter(m=>m.over).length},{label:'Unassigned stories',value:projectStories.filter(st=>st.status!=='done'&&!st.assignee).length}].map(x=><div key={x.label} className="rounded-xl border p-4" style={cardStyle}><p className="text-xs" style={mutedTextStyle}>{x.label}</p><p className="text-2xl font-bold mt-2">{x.value}</p></div>)}</div><section className="rounded-2xl border p-5" style={cardStyle}><div className="flex items-center justify-between mb-4"><h3 className="font-semibold">Workload distribution</h3><button onClick={()=>setActiveView('team')} className="text-xs" style={accentStyle}>Open team directory</button></div><div className="space-y-4">{teamWorkload.map(m=><div key={m.name}><div className="flex flex-wrap justify-between gap-2 text-sm mb-1"><span className="font-medium">{m.name} <span className="text-xs" style={mutedTextStyle}>· {m.role}</span></span><span className="text-xs tabular-nums" style={{color:m.over?theme.dangerRed:theme.textMuted}}>{m.pts}/{m.cap} story points {m.over?'· Over capacity':''}</span></div><div className="h-2 rounded-full overflow-hidden" style={{backgroundColor:theme.bgHover}}><div className="h-full rounded-full" style={{width:`${Math.min(100,m.pts/m.cap*100)}%`,backgroundColor:m.over?theme.dangerRed:theme.accent}}/></div><p className="text-[11px] mt-1" style={mutedTextStyle}>{projectStories.filter(st=>st.assignee===m.name&&st.status!=='done').length} active assignments</p></div>)}</div></section><section className="rounded-2xl border p-5" style={cardStyle}><h3 className="font-semibold mb-3">Unassigned work</h3>{projectStories.filter(st=>st.status!=='done'&&!st.assignee).length?projectStories.filter(st=>st.status!=='done'&&!st.assignee).map(st=><div key={st.id} className="flex items-center justify-between gap-3 border-t py-3" style={borderStyle}><div className="min-w-0"><p className="text-sm font-medium truncate">{st.title}</p><p className="text-xs" style={mutedTextStyle}>{st.storyPoints} points · {st.priority} priority</p></div><button onClick={()=>{setEditingStory(st);setStoryForm(st);setIsStoryModalOpen(true);}} className="text-xs font-medium" style={accentStyle}>Assign</button></div>):<p className="text-sm" style={mutedTextStyle}>All unfinished stories have an assignee.</p>}</section></div>;

  const renderWorkspaceIntelligence = () => {
    const openHigh = projectStories.filter(st=>st.priority==='high'&&st.status!=='done');
    const unassigned = projectStories.filter(st=>st.status!=='done'&&!st.assignee);
    const pendingReqs = projectRequirements.filter(r=>r.status==='draft'||r.status==='review');
    const atRiskRoadmap = projectRoadmapItems.filter(r=>r.status==='at_risk'||r.status==='delayed');
    const signals = [
      ...(openHigh.length>2?[{title:'High-priority backlog concentration',detail:`${openHigh.length} high-priority stories remain unfinished. Review sequencing and sprint capacity.`,level:'warning',action:()=>setWorkspaceTab('backlog'),label:'Review backlog'}]:[]),
      ...(unassigned.length?[{title:'Unassigned delivery work',detail:`${unassigned.length} unfinished stories have no owner. Assign accountability before sprint commitment.`,level:'danger',action:()=>setWorkspaceTab('team'),label:'Review team'}]:[]),
      ...(pendingReqs.length?[{title:'Requirements need attention',detail:`${pendingReqs.length} requirements are in draft or review and may affect scope readiness.`,level:'warning',action:()=>setWorkspaceTab('requirements'),label:'Review requirements'}]:[]),
      ...(atRiskRoadmap.length?[{title:'Roadmap delivery exposure',detail:`${atRiskRoadmap.length} roadmap initiatives are marked at risk or delayed. Revisit dependencies and target dates.`,level:'danger',action:()=>setWorkspaceTab('roadmap'),label:'Review roadmap'}]:[]),
    ];
    return <div className="spm-page-content flex-1 overflow-y-auto p-4 sm:p-6 space-y-5"><div><h2 className="text-xl font-bold">Project intelligence</h2><p className="text-sm mt-1" style={mutedTextStyle}>Evidence-based signals calculated from the current project records.</p></div><div className="rounded-xl border p-4 flex items-start gap-3" style={{...cardStyle,borderLeft:`4px solid ${theme.accent}`}}><Brain size={19} style={accentStyle}/><div><p className="text-sm font-semibold">Data-driven project signals</p><p className="text-xs mt-1" style={mutedTextStyle}>These insights use local project data and predefined rules. They are not generated by an AI model. Connect an AI service to enable predictive analysis and natural-language project Q&A.</p><button onClick={()=>{setActiveView('assistant');setInputText(`Analyze project ${activeProject?.name||''}. Identify delivery risks, scope concerns and recommended next actions using the available project context.`);}} className="mt-3 text-xs font-medium" style={accentStyle}>Ask AI Assistant <ArrowRight size={12} className="inline"/></button></div></div><div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[{label:'High-priority open',value:openHigh.length},{label:'Unassigned stories',value:unassigned.length},{label:'Requirements pending',value:pendingReqs.length},{label:'Roadmap at risk',value:atRiskRoadmap.length}].map(x=><div key={x.label} className="rounded-xl border p-4" style={cardStyle}><p className="text-xs" style={mutedTextStyle}>{x.label}</p><p className="text-2xl font-bold mt-2">{x.value}</p></div>)}</div><section className="rounded-2xl border p-5" style={cardStyle}><h3 className="font-semibold mb-3">Recommended attention areas</h3>{signals.length? <div className="space-y-3">{signals.map((signal,i)=><div key={signal.title} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t pt-3" style={borderStyle}><div className="flex items-start gap-3"><span className="p-2 rounded-lg" style={{backgroundColor:signal.level==='danger'?`${theme.dangerRed}18`:`${theme.warningYellow}20`,color:signal.level==='danger'?theme.dangerRed:'#a16207'}}><AlertTriangle size={15}/></span><div><p className="text-sm font-medium">{signal.title}</p><p className="text-xs mt-1" style={mutedTextStyle}>{signal.detail}</p></div></div><button onClick={signal.action} className="text-xs font-medium whitespace-nowrap" style={accentStyle}>{signal.label} <ArrowRight size={12} className="inline"/></button></div>)}</div>:<p className="text-sm" style={mutedTextStyle}>No immediate attention signals were detected in the available project data.</p>}</section></div>;
  };

  // =========================================================
  // RENDER: PROJECT WORKSPACE
  // =========================================================
  const renderWorkspace = () => {
    const project = activeProject;
    if (!project) return <div className="flex-1 p-8 text-center"><p className="text-sm" style={mutedTextStyle}>Select a project to open its workspace.</p><button onClick={() => setActiveView('projects')} className="mt-3 px-4 py-2 rounded-lg text-white text-sm" style={{backgroundColor:theme.accent}}>Browse projects</button></div>;
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="spm-workspace-header sticky top-0 z-20 border-b px-4 sm:px-6 pt-4 sm:pt-5 pb-0 flex-shrink-0 backdrop-blur-xl" style={{ ...borderStyle, backgroundColor: theme.bgMain }}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1"><span className="w-3 h-3 rounded-full" style={{backgroundColor:project.color}}/><h1 className="text-2xl font-bold">{project.name}</h1></div>
              <p className="text-sm" style={mutedTextStyle}>{project.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex items-center gap-2 rounded-lg border px-2.5 py-1.5 min-w-0" style={inputStyle}>
                <FolderKanban size={14} className="shrink-0" style={accentStyle}/>
                <label htmlFor="workspace-project-switcher" className="sr-only">Select project</label>
                <select
                  id="workspace-project-switcher"
                  aria-label="Select project"
                  value={activeProjectId}
                  onChange={(event) => {
                    const nextProject = projects.find(item => item.id === event.target.value);
                    if (!nextProject) return;
                    setActiveProjectId(nextProject.id);
                    setWorkspaceTab('overview');
                    setIsProjectSwitcherOpen(false);
                    setIsDashboardCustomizeOpen(false);
                  }}
                  className="max-w-[190px] min-w-[110px] bg-transparent text-sm font-medium outline-none cursor-pointer"
                  style={{ color: theme.textMain }}
                >
                  {projects.map(item => (
                    <option key={item.id} value={item.id} style={{ backgroundColor: theme.bgMain, color: theme.textMain }}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} className="pointer-events-none shrink-0" style={mutedTextStyle}/>
              </div>
              {['requirements','backlog','sprints','planning'].includes(workspaceTab) && <button onClick={() => { if (workspaceTab === 'requirements') openNewRequirement(); else if (workspaceTab === 'backlog') openNewStory(); else setIsNewSprintModalOpen(true); }} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-white text-sm font-medium" style={{backgroundColor:theme.accent}}><Plus size={14}/>{workspaceTab === 'requirements' ? 'Requirement' : workspaceTab === 'backlog' ? 'Story' : 'Sprint'}</button>}
            </div>
          </div>
          <div className="spm-workspace-tabs flex items-center gap-1 overflow-x-auto -mb-px overscroll-x-contain" role="tablist" aria-label="Project workspace sections">
            {WORKSPACE_TABS.map(tab=><button key={tab.id} onClick={()=>setWorkspaceTab(tab.id)} role="tab" aria-selected={workspaceTab===tab.id} className="flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]" style={{borderColor:workspaceTab===tab.id?theme.accent:'transparent',color:workspaceTab===tab.id?theme.accent:theme.textMuted}}><tab.icon size={15}/>{tab.label}</button>)}
          </div>
        </div>
        <div className="flex-1 flex overflow-hidden">
          {workspaceTab === 'overview' && renderWorkspaceOverview()}
          {workspaceTab === 'planning' && renderWorkspacePlanning()}
          {workspaceTab === 'requirements' && renderRequirements()}
          {workspaceTab === 'backlog' && renderBacklog()}
          {workspaceTab === 'sprints' && renderSprints()}
          {workspaceTab === 'roadmap' && renderRoadmap()}
          {workspaceTab === 'risks' && renderWorkspaceRisks()}
          {workspaceTab === 'team' && renderWorkspaceTeam()}
          {workspaceTab === 'architecture' && renderArchitecture()}
          {workspaceTab === 'documents' && renderDocuments()}
          {workspaceTab === 'analytics' && renderAnalytics()}
          {workspaceTab === 'intelligence' && renderWorkspaceIntelligence()}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard': return renderDashboard();
      case 'workspace': return renderWorkspace();
      case 'projects': return renderProjects();
      case 'assistant': return renderAssistant();
      case 'team': return renderTeam();
      case 'knowledge': return renderKnowledgeBase();
      case 'estimator': return renderEstimator();
      case 'traceability': return renderTraceability();
      case 'simulator': return renderSimulator();
      case 'integrations': return renderIntegrations();
      case 'account': return renderAccount();
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  };

  const activeNavItem = [...NAV_ITEMS, { id: 'account', label: 'Account', icon: User }, { id: 'settings', label: 'Settings', icon: Settings }].find(n => n.id === activeView);

  // =========================================================
  // MAIN RETURN
  // =========================================================
  return (
    <div
      className="spm-app-shell h-[100dvh] min-h-[100dvh] flex overflow-hidden"
      style={{
        ...containerStyle,
        '--spm-border': theme.borderMain,
        '--spm-bg': theme.bgMain,
        '--spm-accent': theme.accent,
        '--spm-muted': theme.textMuted,
      } as React.CSSProperties}
    >
      <style jsx global>{`
        * {
          scrollbar-width: thin;
          scrollbar-color: #596273 transparent;
        }
        *::-webkit-scrollbar { width: 8px; height: 8px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb {
          background: #596273;
          border: 2px solid transparent;
          border-radius: 999px;
          background-clip: padding-box;
          min-height: 36px;
        }
        *::-webkit-scrollbar-thumb:hover {
          background: #7b8798;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        *::-webkit-scrollbar-thumb:active {
          background: #3b82f6;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
        *::-webkit-scrollbar-corner { background: transparent; }
        *:focus-visible {
          outline: 2px solid #3b82f6;
          outline-offset: 2px;
        }
        button, [role="button"] { -webkit-tap-highlight-color: transparent; }
        button:disabled { cursor: not-allowed; }
        html { scroll-behavior: smooth; }
        body { overscroll-behavior-y: none; }
        ::selection { background: rgba(59, 130, 246, .22); }
        .spm-app-shell {
          letter-spacing: -0.012em;
          font-feature-settings: "ss01" on, "cv11" on;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }
        .spm-app-shell button, .spm-app-shell a, .spm-app-shell input, .spm-app-shell select, .spm-app-shell textarea {
          transition: background-color .16s ease, border-color .16s ease, color .16s ease, box-shadow .16s ease, transform .16s ease;
        }
        .spm-app-shell button:active:not(:disabled) { transform: translateY(1px); }
        .spm-app-shell button:focus-visible, .spm-app-shell a:focus-visible, .spm-app-shell input:focus-visible, .spm-app-shell select:focus-visible, .spm-app-shell textarea:focus-visible { outline: 2px solid var(--spm-accent, #3b82f6); outline-offset: 2px; }
        .spm-app-shell [class*="rounded-2xl"][class*="border"] { border-color: var(--spm-border, inherit); box-shadow: 0 1px 2px rgba(15, 23, 42, .025); }
        .spm-app-shell section[class*="rounded-2xl"], .spm-app-shell article[class*="rounded-2xl"] { min-width: 0; }
        .spm-workspace-header { background: color-mix(in srgb, var(--spm-bg, #fff) 92%, transparent); }
        .spm-app-shell input, .spm-app-shell select, .spm-app-shell textarea { min-width: 0; }
        .spm-app-shell button:focus-visible { border-radius: 10px; }
        .spm-app-shell :is(input, select, textarea) { border-radius: 10px; }
        .spm-app-shell :is(input, select, textarea)::placeholder { color: var(--spm-muted, #9ca3af); opacity: .85; }
        .spm-app-shell :is(button, a) { -webkit-tap-highlight-color: transparent; }
        .spm-app-shell .spm-page-content { min-width: 0; }
        .spm-app-shell .spm-main-content > * { min-width: 0; }
        .spm-app-shell [aria-current="page"] { font-weight: 600; }
        .spm-workspace-tabs { scrollbar-width: none; }
        .spm-workspace-tabs::-webkit-scrollbar { display: none; }
        .spm-assistant-messages { overscroll-behavior: contain; }
        .spm-assistant-composer { padding-bottom: max(.75rem, env(safe-area-inset-bottom)); }
        .spm-page-content { overscroll-behavior: contain; }
        @media (hover: hover) and (pointer: fine) {
          .spm-app-shell button:hover:not(:disabled) { border-color: rgba(100, 116, 139, .45); }
          .spm-app-shell .spm-health-center:hover { box-shadow: 0 8px 24px rgba(15, 23, 42, .045); }
        }
        @media (max-width: 767px) {
          .spm-page-content { padding-bottom: calc(5.5rem + env(safe-area-inset-bottom)); }
          .spm-workspace-header { padding-top: .85rem; }
          .spm-app-shell section[class*="rounded-2xl"] { border-radius: 1rem; }
          .spm-app-shell [class*="grid-cols-4"] { min-width: 0; }
          .spm-app-shell .spm-main-content { min-width: 0; }
          .spm-workspace-tabs button { padding-left: .7rem; padding-right: .7rem; font-size: .78rem; }
          input, select, textarea { max-width: 100%; font-size: 16px; }
          table { min-width: 620px; }
          button { touch-action: manipulation; }
          .mobile-page-content { padding-bottom: calc(5.25rem + env(safe-area-inset-bottom)); }
          .mobile-bottom-nav { padding-bottom: max(.5rem, env(safe-area-inset-bottom)); }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; }
        }
      `}</style>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-all duration-200 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        } ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
        style={{ backgroundColor: theme.bgPanel, borderColor: theme.borderMain }}
      >
        <div
          className={`flex h-16 flex-shrink-0 items-center border-b ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
          }`}
          style={borderStyle}
        >
          {!sidebarCollapsed && (
            <button
              onClick={() => { setActiveView('dashboard'); setIsSidebarOpen(false); }}
              className="flex min-w-0 items-center gap-2 text-left"
              aria-label="Smart PM home"
            >
              <AppLogo />
              <span className="truncate text-sm font-bold">Smart Product Manager</span>
            </button>
          )}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
            style={mutedTextStyle}
          >
            {sidebarCollapsed ? <AppLogo /> : <PanelLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveView(item.id); setIsSidebarOpen(false); }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  sidebarCollapsed ? 'justify-center' : ''
                }`}
                style={{
                  backgroundColor: active ? `${theme.accent}15` : 'transparent',
                  color: active ? theme.accent : theme.textSecondary,
                }}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="flex-shrink-0 border-t p-2" style={borderStyle}>
          <button
            onClick={() => { setActiveView('settings'); setSettingsTab('general'); setIsSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Settings' : undefined}
            className={`mb-1 w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${sidebarCollapsed ? 'justify-center' : ''}`}
            style={{ backgroundColor: activeView === 'settings' ? `${theme.accent}15` : 'transparent', color: activeView === 'settings' ? theme.accent : theme.textSecondary }}
          >
            <Settings size={18} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>
          <button
            onClick={() => { setActiveView('account'); setIsSidebarOpen(false); }}
            title={sidebarCollapsed ? 'Account' : undefined}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
            style={{
              backgroundColor: activeView === 'account' ? `${theme.accent}15` : 'transparent',
              color: activeView === 'account' ? theme.accent : theme.textSecondary,
            }}
          >
            <User size={18} className="flex-shrink-0" />
            {!sidebarCollapsed && <span>Account</span>}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main column */}
      <div className={`flex-1 min-w-0 flex flex-col overflow-hidden transition-all duration-200 ${
        sidebarCollapsed ? 'md:ml-16' : 'md:ml-64'
      }`}>
        {/* Top bar */}
        <header
          className="relative z-20 flex h-14 sm:h-16 flex-shrink-0 items-center justify-between gap-2 sm:gap-3 border-b px-3 sm:px-6"
          style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="rounded-lg p-2 md:hidden"
              style={mutedTextStyle}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <div className="block min-w-0 max-w-[28vw] sm:max-w-none">
              <h1 className="truncate text-sm sm:text-base font-semibold">{activeNavItem?.label || 'Smart PM'}</h1>
            </div>
            <button
              onClick={() => { setIsCommandPaletteOpen(true); setCommandQuery(''); }}
              className="flex items-center gap-2 rounded-xl border px-2.5 sm:px-3 py-2 text-xs"
              style={inputStyle}
              aria-label="Search workspace"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden opacity-50 sm:inline">⌘+K / ctrl+K</kbd>
            </button>
          </div>

          <div className="flex flex-shrink-0 items-center gap-1">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={e => { e.stopPropagation(); setIsNotificationsOpen(!isNotificationsOpen); }}
                className="relative rounded-lg p-2"
                style={mutedTextStyle}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span
                    className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                    style={{ backgroundColor: theme.dangerRed }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <div
                  className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border shadow-xl"
                  style={cardStyle}
                  onClick={e => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between border-b px-4 py-3" style={borderStyle}>
                    <span className="text-sm font-semibold">Notifications</span>
                    <button
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                      className="text-xs"
                      style={accentStyle}
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 && (
                      <p className="py-7 text-center text-xs" style={mutedTextStyle}>No notifications</p>
                    )}
                    {notifications.length > 0 && <div className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider" style={dimTextStyle}>Recent</div>}
                    {notifications.map(n => {
                      const tone = n.type === 'danger' ? theme.dangerRed
                        : n.type === 'warning' ? theme.warningYellow
                        : n.type === 'success' ? theme.successGreen : theme.accent;
                      return (
                        <button
                          key={n.id}
                          onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                          className="flex w-full items-start gap-3 border-b px-4 py-3 text-left last:border-0 hover:opacity-80"
                          style={{ ...borderStyle, backgroundColor: n.read ? 'transparent' : `${tone}08` }}
                        >
                          <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: tone }} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-medium">{n.title}</span>
                            <span className="mt-1 block text-xs" style={mutedTextStyle}>{n.message}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>


          </div>
        </header>

        {/* Active view */}
        <main className="spm-main-content flex-1 min-h-0 flex overflow-hidden">
          {renderContent()}
        </main>
        {activeView !== 'assistant' && (
          <nav aria-label="Primary mobile navigation" className="mobile-bottom-nav relative z-30 flex-shrink-0 md:hidden border-t backdrop-blur-xl bg-white/90 dark:bg-slate-950/90" style={{ borderColor: theme.borderMain, backgroundColor: isDark ? 'rgba(10,10,10,.94)' : 'rgba(255,255,255,.94)' }}>
            <div className="grid grid-cols-4 gap-1 px-2 pt-2 pb-0.5">
              {[
                { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
                { id: 'projects', label: 'Projects', icon: FolderKanban },
                { id: 'assistant', label: 'AI', icon: Sparkles },
                { id: 'workspace', label: 'Workspace', icon: Layers },
              ].map(item => (
                <button key={item.id} onClick={() => { setActiveView(item.id); if (item.id === 'workspace') setWorkspaceTab('overview'); setIsSidebarOpen(false); }} className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium" style={{ color: activeView === item.id ? theme.accent : theme.textMuted }}>
                  <item.icon size={19} strokeWidth={activeView === item.id ? 2.4 : 1.8} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className="flex items-start gap-2.5 rounded-xl border p-3 shadow-lg"
            style={{
              backgroundColor: theme.bgCard,
              borderColor: t.type === 'success' ? theme.successGreen : t.type === 'error' ? theme.dangerRed : theme.borderMain,
            }}
          >
            <span
              className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: t.type === 'success' ? theme.successGreen : t.type === 'error' ? theme.dangerRed : theme.textMuted }}
            >
              {t.type === 'success' ? <Check size={12} /> : t.type === 'error' ? <AlertCircle size={12} /> : <Info size={12} />}
            </span>
            <p className="flex-1 text-sm">{t.message}</p>
            <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))} style={mutedTextStyle} aria-label="Dismiss notification">
              <X size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* === MODALS === */}

      {/* New Project */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsNewProjectModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">New Project</h2><button onClick={() => setIsNewProjectModalOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-3">
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Name</label><input value={newProjectForm.name} onChange={e => setNewProjectForm({ ...newProjectForm, name: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Description</label><textarea rows={3} value={newProjectForm.description} onChange={e => setNewProjectForm({ ...newProjectForm, description: e.target.value })} className="w-full rounded-lg border p-2 mt-1 text-sm" style={inputStyle} /></div>
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Tech stack (comma separated)</label><input value={newProjectForm.techStack} onChange={e => setNewProjectForm({ ...newProjectForm, techStack: e.target.value })} placeholder="React, Node.js, PostgreSQL" className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setIsNewProjectModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={handleCreateProject} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* New / Edit Requirement */}
      {isNewRequirementModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsNewRequirementModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">{editingRequirement ? 'Edit' : 'New'} Requirement</h2><button onClick={() => setIsNewRequirementModalOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-3">
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Title</label><input value={newRequirementForm.title} onChange={e => setNewRequirementForm({ ...newRequirementForm, title: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Description</label><textarea rows={3} value={newRequirementForm.description} onChange={e => setNewRequirementForm({ ...newRequirementForm, description: e.target.value })} className="w-full rounded-lg border p-2 mt-1 text-sm" style={inputStyle} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Type</label><select value={newRequirementForm.type} onChange={e => setNewRequirementForm({ ...newRequirementForm, type: e.target.value as any })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle}><option value="functional">Functional</option><option value="non-functional">Non-Functional</option></select></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Priority</label><select value={newRequirementForm.priority} onChange={e => setNewRequirementForm({ ...newRequirementForm, priority: e.target.value as any })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setIsNewRequirementModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={handleSaveRequirement} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* New / Edit Story */}
      {isStoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsStoryModalOpen(false)} />
          <div className="relative w-full max-w-2xl rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">{editingStory ? 'Edit' : 'New'} User Story</h2><button onClick={() => setIsStoryModalOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-3">
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Title</label><input value={storyForm.title} onChange={e => setStoryForm({ ...storyForm, title: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-medium" style={mutedTextStyle}>As a</label><input value={storyForm.asA} onChange={e => setStoryForm({ ...storyForm, asA: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>I want</label><input value={storyForm.iWant} onChange={e => setStoryForm({ ...storyForm, iWant: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>So that</label><input value={storyForm.soThat} onChange={e => setStoryForm({ ...storyForm, soThat: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Story points</label><input type="number" value={storyForm.storyPoints} onChange={e => setStoryForm({ ...storyForm, storyPoints: parseInt(e.target.value) || 1 })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Priority</label><select value={storyForm.priority} onChange={e => setStoryForm({ ...storyForm, priority: e.target.value as any })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Status</label><select value={storyForm.status} onChange={e => setStoryForm({ ...storyForm, status: e.target.value as any })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle}><option value="backlog">Backlog</option><option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="review">Review</option><option value="done">Done</option></select></div>
              </div>
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Assignee</label><select value={storyForm.assignee || ''} onChange={e => setStoryForm({ ...storyForm, assignee: e.target.value || undefined })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle}><option value="">Unassigned</option>{teamWorkload.map(m => <option key={m.name} value={m.name}>{m.name}</option>)}</select></div>
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setIsStoryModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={handleSaveStory} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* New Sprint */}
      {isNewSprintModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsNewSprintModalOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">New Sprint</h2><button onClick={() => setIsNewSprintModalOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-3">
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Name</label><input value={newSprintForm.name} onChange={e => setNewSprintForm({ ...newSprintForm, name: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              <div><label className="text-xs font-medium" style={mutedTextStyle}>Goal</label><input value={newSprintForm.goal} onChange={e => setNewSprintForm({ ...newSprintForm, goal: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium" style={mutedTextStyle}>Start date</label><input type="date" value={newSprintForm.startDate} onChange={e => setNewSprintForm({ ...newSprintForm, startDate: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
                <div><label className="text-xs font-medium" style={mutedTextStyle}>End date</label><input type="date" value={newSprintForm.endDate} onChange={e => setNewSprintForm({ ...newSprintForm, endDate: e.target.value })} className="h-9 w-full rounded-lg border px-3 text-sm mt-1" style={inputStyle} /></div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setIsNewSprintModalOpen(false)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={handleCreateSprint} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Create</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Extract */}
      {isAIExtractOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsAIExtractOpen(false)} />
          <div className="relative w-full max-w-2xl rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}>
              <div><h2 className="text-base font-semibold">AI Extract Requirements</h2><p className="text-xs mt-0.5" style={mutedTextStyle}>Paste a project brief — AI structures requirements</p></div>
              <button onClick={() => setIsAIExtractOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button>
            </div>
            <div className="p-6">
              <textarea id="ai-extract-input" rows={10} placeholder="Paste your project description, meeting notes, or client brief…" className="w-full rounded-xl border p-3 text-sm outline-none" style={inputStyle} />
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setIsAIExtractOpen(false)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={() => { const el = document.getElementById('ai-extract-input') as HTMLTextAreaElement; handleAIExtractRequirements(el?.value ?? ''); }} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}><Sparkles size={14} />Extract</button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Document */}
      {isGenerateDocOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsGenerateDocOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">Generate Document</h2><button onClick={() => setIsGenerateDocOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-2">
              {(['PRD', 'BRD', 'SRS', 'UAT', 'REL', 'EST'] as DocumentKind[]).map(k => (
                <button key={k} onClick={() => { handleGenerateDocument(k); setIsGenerateDocOpen(false); }} className="w-full flex items-center gap-3 p-3 rounded-lg border text-left" style={{ borderColor: theme.borderMain }}>
                  <FileText size={16} style={accentStyle} />
                  <div><p className="text-sm font-medium">{k}</p><p className="text-xs" style={mutedTextStyle}>{k === 'PRD' ? 'Product Requirements Document' : k === 'BRD' ? 'Business Requirements Document' : k === 'SRS' ? 'Software Requirements Specification' : k === 'UAT' ? 'User Acceptance Test Plan' : k === 'REL' ? 'Release Notes' : 'Project Estimate'}</p></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Generate Architecture */}
      {isGenerateArchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsGenerateArchOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">Generate Architecture</h2><button onClick={() => setIsGenerateArchOpen(false)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 grid grid-cols-3 gap-2">
              {[
                { id: 'system', label: 'System', icon: Layers },
                { id: 'er', label: 'ER Diagram', icon: Database },
                { id: 'sequence', label: 'Sequence', icon: GitBranch },
              ].map(k => (
                <button key={k.id} onClick={() => handleGenerateArchitecture(k.id)} className="flex flex-col items-center gap-2 p-4 rounded-xl border" style={{ borderColor: theme.borderMain }}>
                  <k.icon size={20} style={accentStyle} /><span className="text-xs font-medium">{k.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Connect Integration */}
      {connectingName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setConnectingName(null)} />
          <div className="relative w-full max-w-md rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}><h2 className="text-base font-semibold">Connect {connectingName}</h2><button onClick={() => setConnectingName(null)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button></div>
            <div className="p-6 space-y-3">
              <div><label className="text-xs font-medium block mb-1" style={mutedTextStyle}>{connectingName} Personal Access Token</label><input type="password" placeholder="ghp_…" className="h-9 w-full rounded-lg border px-3 text-sm font-mono" style={inputStyle} /></div>
              <div className="rounded-lg border p-3 text-xs" style={{ borderColor: `${theme.successGreen}40`, backgroundColor: `${theme.successGreen}10`, color: theme.textSecondary }}><Shield size={12} className="inline mr-1" />Token is sent to the server and never stored client-side.</div>
            </div>
            <div className="flex items-center justify-end gap-2 px-6 py-3 border-t" style={borderStyle}>
              <button onClick={() => setConnectingName(null)} className="px-4 py-2 rounded-lg border text-sm" style={inputStyle}>Cancel</button>
              <button onClick={() => { setConnectedIntegrations(prev => [...prev, connectingName]); showToast('success', `${connectingName} connected`); setConnectingName(null); }} className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.accent }}>Connect</button>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview */}
      {previewDocument && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setPreviewDocument(null)} />
          <div className="relative w-full max-w-3xl max-h-[85vh] rounded-2xl border shadow-xl flex flex-col" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center justify-between px-6 py-4 border-b" style={borderStyle}>
              <h2 className="text-base font-semibold">{previewDocument.title}</h2>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDownloadDoc(previewDocument)} className="px-3 py-1.5 rounded-lg border text-xs" style={inputStyle}><Download size={12} className="inline mr-1" />Download</button>
                <button onClick={() => setPreviewDocument(null)} className="p-1.5 rounded-lg" style={mutedTextStyle}><X size={18} /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6"><MarkdownRenderer content={previewDocument.content} theme={theme} /></div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu && (
        <div className="fixed z-50 w-48 rounded-lg border shadow-lg py-1" style={{ ...cardStyle, left: contextMenu.x, top: contextMenu.y }} onClick={e => e.stopPropagation()}>
          <button onClick={() => handlePinChat(contextMenu.id)} className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2" style={{ color: theme.textMain }}><Pin size={14} />{pinnedChatIds.includes(contextMenu.id) ? 'Unpin' : 'Pin'}</button>
          <button onClick={() => handleRenameClick(contextMenu.id)} className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2" style={{ color: theme.textMain }}><Pencil size={14} />Rename</button>
          <button onClick={() => handleArchiveChat(contextMenu.id)} className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2" style={{ color: theme.textMain }}><Archive size={14} />Archive</button>
          <button onClick={() => { handleDeleteChat(contextMenu.id); setContextMenu(null); }} className="w-full text-left px-3 py-1.5 text-sm flex items-center gap-2" style={{ color: theme.dangerRed }}><Trash2 size={14} />Delete</button>
        </div>
      )}

      {/* Rename Chat */}
      {renamingChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setRenamingChat(null)} />
          <div className="relative w-full max-w-sm rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="p-6 space-y-3">
              <label className="text-sm font-medium">Rename chat</label>
              <input value={renameInputValue} onChange={e => setRenameInputValue(e.target.value)} autoFocus className="h-9 w-full rounded-lg border px-3 text-sm" style={inputStyle} />
              <div className="flex justify-end gap-2"><button onClick={() => setRenamingChat(null)} className="px-3 py-1.5 rounded-lg border text-sm" style={inputStyle}>Cancel</button><button onClick={handleSaveRename} className="px-3 py-1.5 rounded-lg text-white text-sm" style={{ backgroundColor: theme.accent }}>Save</button></div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Dialog */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setConfirmDialog(null)} />
          <div className="relative w-full max-w-md rounded-2xl border shadow-xl" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="p-6 space-y-3">
              <h3 className="text-base font-semibold">{confirmDialog.title}</h3>
              <p className="text-sm" style={mutedTextStyle}>{confirmDialog.message}</p>
              <div className="flex justify-end gap-2 pt-2"><button onClick={() => setConfirmDialog(null)} className="px-3 py-1.5 rounded-lg border text-sm" style={inputStyle}>Cancel</button><button onClick={() => { confirmDialog.onConfirm(); setConfirmDialog(null); }} className="px-3 py-1.5 rounded-lg text-white text-sm font-medium" style={{ backgroundColor: theme.dangerRed }}>Confirm</button></div>
            </div>
          </div>
        </div>
      )}

      {/* Command Palette */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[max(5rem,12vh)] sm:pt-32 p-3 sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsCommandPaletteOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden" style={{ backgroundColor: theme.bgMain, borderColor: theme.borderMain }}>
            <div className="flex items-center gap-2 px-4 py-3 border-b" style={borderStyle}>
              <Search size={16} style={dimTextStyle} />
              <input value={commandQuery} onChange={e => setCommandQuery(e.target.value)} placeholder="Jump to view or action…" autoFocus className="flex-1 bg-transparent outline-none text-sm" style={{ color: theme.textMain }} />
            </div>
            <div className="max-h-80 overflow-y-auto py-1">
              {[...NAV_ITEMS, { id: 'account', label: 'Account', icon: User }, { id: 'settings', label: 'Settings', icon: Settings }].filter(n => !commandQuery || n.label.toLowerCase().includes(commandQuery.toLowerCase())).map(n => (
                <button key={n.id} onClick={() => { setActiveView(n.id); if(n.id==='workspace')setWorkspaceTab('overview'); setIsCommandPaletteOpen(false); }} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-left" style={{ color: theme.textMain }}>
                  <n.icon size={14} style={mutedTextStyle} />{n.label}
                </button>
              ))}
              {commandQuery.trim() && [...projects.filter(p=>p.name.toLowerCase().includes(commandQuery.toLowerCase())).map(p=>({id:p.id,label:p.name,kind:'Project'})),...requirements.filter(r=>r.title.toLowerCase().includes(commandQuery.toLowerCase())).map(r=>({id:r.id,label:r.title,kind:'Requirement'})),...userStories.filter(st=>st.title.toLowerCase().includes(commandQuery.toLowerCase())).map(st=>({id:st.id,label:st.title,kind:'Story'}))].slice(0,8).map(result=><button key={`${result.kind}-${result.id}`} onClick={()=>{const p=projects.find(x=>x.id===result.id);if(p){setActiveProjectId(p.id);setWorkspaceTab('overview');setActiveView('workspace');}else if(result.kind==='Requirement'){openInWorkspace('requirements');}else{openInWorkspace('backlog');}setIsCommandPaletteOpen(false);}} className="w-full flex items-center justify-between gap-3 px-4 py-2 text-left hover:bg-black/5 dark:hover:bg-white/5"><span className="flex items-center gap-2 text-sm"><Search size={13} style={mutedTextStyle}/>{result.label}</span><span className="text-[10px]" style={mutedTextStyle}>{result.kind}</span></button>)}
            </div>
          </div>
        </div>
      )}

      {/* Hidden file inputs */}
      <input ref={fileInputRef} type="file" multiple onChange={handleFileChange} className="hidden" />
      <input ref={importFileRef} type="file" accept=".json" onChange={handleImportData} className="hidden" />
    </div>
  );
}