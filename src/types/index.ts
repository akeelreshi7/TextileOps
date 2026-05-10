export type UserRole = 'admin' | 'sales' | 'coordinator' | 'production' | 'qa' | 'client';

export type ApprovalStatus =
  | 'draft'
  | 'internal_review'
  | 'ready_for_client'
  | 'client_reviewing'
  | 'revision_requested'
  | 'approved'
  | 'production_ready'
  | 'archived';

export type SampleStatus = 'draft' | 'in_review' | 'approved' | 'rejected' | 'archived' | 'in_production';
export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  avatar_url?: string;
  company_id?: string;
  initials: string;
}

export interface Sample {
  id: string;
  name: string;
  type: string;
  composition: string;
  color: string;
  gsm: number;
  width?: string;
  finish?: string;
  status: SampleStatus;
  images: string[];
  vendor_id?: string;
  vendor_name?: string;
  project_id?: string;
  client_id?: string;
  current_version: number;
  tags: string[];
  internal_notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface SampleRevision {
  id: string;
  sample_id: string;
  version: string;
  date: string;
  user: string;
  note: string;
  status: 'current' | 'archived';
  changes?: Record<string, { old: string; new: string }>;
}

export interface Approval {
  id: string;
  sample_id: string;
  sample_name: string;
  client_id: string;
  client_name: string;
  status: ApprovalStatus;
  current_step: number;
  total_steps: number;
  deadline?: string;
  assigned_to?: string;
  composition?: string;
  gsm?: number;
  color?: string;
  created_at: string;
  updated_at: string;
  history: ApprovalHistoryItem[];
  commentsList: ApprovalComment[];
}

export interface ApprovalHistoryItem {
  date: string;
  action: string;
  user: string;
  note: string;
}

export interface ApprovalComment {
  user: string;
  time: string;
  text: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  contact: string;
  email: string;
  phone?: string;
  location: string;
  status: 'active' | 'inactive' | 'prospect';
  projectsCount: number;
  lastActivity: string;
  avatarColor: string;
  projects: ClientProject[];
  notes?: string;
}

export interface ClientProject {
  id: string;
  name: string;
  status: string;
  deadline: string;
}

export interface Vendor {
  id: string;
  name: string;
  contact_person: string;
  email: string;
  phone?: string;
  category: string;
  location: string;
  samples_count: number;
  lead_time?: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  client_id: string;
  client_name: string;
  status: ProjectStatus;
  deadline: string;
  owner: string;
  team_members: string[];
  description?: string;
  samples_count: number;
  tasks_count: number;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  assignee: string;
  assignee_initials: string;
  due_date: string;
  priority: TaskPriority;
  status: TaskStatus;
  project_id?: string;
  project_name?: string;
  sample_id?: string;
  sample_name?: string;
  created_at: string;
}

export interface Comment {
  id: string;
  target_id: string;
  target_type: 'sample' | 'approval' | 'project' | 'task';
  user_id: string;
  user_name: string;
  user_initials: string;
  content: string;
  is_internal: boolean;
  attachments?: string[];
  created_at: string;
}

export interface Notification {
  id: string;
  type: 'approval_request' | 'revision_request' | 'deadline_reminder' | 'mention' | 'upload_complete' | 'task_assigned' | 'comment';
  title: string;
  message: string;
  read: boolean;
  entity_id?: string;
  entity_type?: string;
  created_at: string;
}

export interface ActivityEvent {
  id: string;
  type: 'approval' | 'revision' | 'upload' | 'comment' | 'status_change' | 'task' | 'create';
  user: string;
  action: string;
  target: string;
  target_href?: string;
  time: string;
}

export interface DocumentFile {
  id: string;
  name: string;
  type: 'pdf' | 'spec_sheet' | 'approval_summary' | 'revision_report' | 'image' | 'cad' | 'other';
  size: string;
  sample_id?: string;
  sample_name?: string;
  project_id?: string;
  project_name?: string;
  generated_at: string;
  generated_by: string;
  version: number;
  url?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  avatar_color: string;
  status: 'online' | 'offline' | 'away';
  last_active: string;
  tasks_count: number;
  approvals_count: number;
}
