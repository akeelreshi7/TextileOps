export type UserRole = 'admin' | 'sales' | 'coordinator' | 'production' | 'qa' | 'client' | 'vendor';

export type SampleType = 
  | 'proto'
  | 'fit'
  | 'pp'
  | 'lab_dip'
  | 'strike_off'
  | 'salesman'
  | 'top'
  | 'size_set'
  | 'production';

export type ColorApprovalStatus =
  | 'pending_lab_dip'
  | 'lab_dip_submitted'
  | 'under_review'
  | 'shade_approved'
  | 'shade_rejected'
  | 'revision_requested';

export type ApprovalStatus =
  | 'draft'
  | 'internal_review'
  | 'ready_for_client'
  | 'client_reviewing'
  | 'revision_requested'
  | 'approved'
  | 'production_ready'
  | 'archived';

export type SampleStatus =
  | 'draft'
  | 'internal_review'
  | 'qa_review'
  | 'client_review'
  | 'revision_requested'
  | 'approved'
  | 'production_ready'
  | 'archived';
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
  
  // Real DB Columns
  sku?: string;
  priority?: string;
  weaveType?: string;
  finishType?: string;
  pattern?: string;
  deadline?: string;
  clientVisible?: boolean;
  
  // Textile-Specific Fabric Specifications
  sampleType?: SampleType;
  knitType?: string;
  yarnCount?: string;
  yarnType?: string;
  shrinkageWarp?: number;
  shrinkageWeft?: number;
  stretchPercent?: number;
  fabricConstruction?: string;
  dyeLot?: string;
  pantoneRef?: string;
  colorRef?: string;
  washTreatment?: string;
  supplierBatch?: string;
  sampleCategory?: string;
  buyerStyleCode?: string;
  buyerReference?: string;
  season?: string;
  collection?: string;
  colorApprovalStatus?: ColorApprovalStatus;
  
  vendor_id?: string;
  vendor_name?: string;
  project_id?: string;
  client_id?: string;
  clientId?: string;
  current_version: number;
  tags: string[];
  internal_notes?: string;
  internalNotes?: string;
  userId?: string;
  user_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  
  // Relations
  vendor?: any;
  project?: any;
  user?: any;
  revisions?: any[];
  approvals?: any[];
  documents?: any[];
  tasks?: any[];
  comments?: any[];
  stage?: string;
  timelineEvents?: any[];
}

export interface SampleRevision {
  id: string;
  sampleId: string;
  versionNumber: number;
  reason?: string | null;
  note: string;
  status: 'PENDING' | 'APPROVED' | 'PRODUCTION_READY' | 'ARCHIVED';
  revisionType: 'CLIENT' | 'INTERNAL' | 'QA' | 'PRODUCTION' | 'VENDOR';
  userId: string;
  user?: any;
  composition?: string | null;
  gsm?: number | null;
  color?: string | null;
  weaveType?: string | null;
  finishType?: string | null;
  vendor?: string | null;
  images: string[];
  snapshot?: any;
  isLocked: boolean;
  basedOnRevisionId?: string | null;
  basedOnRevision?: any;
  derivedRevisions?: any[];
  approvalId?: string | null;
  approval?: any;
  comments?: any[];
  createdAt: string;
  sample?: any;
}

export interface Approval {
  id: string;
  sample_id: string;
  sampleId?: string;
  sample_name: string;
  client_id: string;
  client_name: string;
  status: ApprovalStatus;
  rawStatus?: string;
  current_step: number;
  total_steps: number;
  deadline?: string;
  assigned_to?: string;
  composition?: string;
  gsm?: number;
  color?: string;
  blockedBy?: string;
  clientToken?: string;
  created_at: string;
  updated_at: string;
  history: ApprovalHistoryItem[];
  commentsList: ApprovalComment[];
  sample?: any;
  client?: any;
  comments?: number;
  versions?: number;
  approvalRound?: number;
  expiresAt?: string;
  buyerNameSnapshot?: string;
  buyerEmailSnapshot?: string;
  emailSentAt?: string;
  emailDeliveredAt?: string;
  emailOpenedAt?: string;
  viewedAt?: string;
  viewedBy?: string;
  reminderSentAt?: string;
  reminderCount?: number;
  decisionDate?: string;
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
  isInternal?: boolean;
  content?: string;
  userId?: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  contact?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  location?: string;
  status: string;
  isPriorityAccount?: boolean;
  coordinator?: any;
  approvals?: any[];
  projects?: any[];
  health?: string;
  
  users?: any[];
  clientInvitations?: any[];
  
  portalEnabled?: boolean;
  invitedAt?: string;
  acceptedAt?: string;
  lastLoginAt?: string;
  
  // Legacy stubs
  projectsCount?: number;
  lastActivity?: string;
  avatarColor?: string;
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
  contact_person?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  category?: string;
  location?: string;
  country?: string;
  region?: string;
  status: string;
  materialTypes?: string[];
  coordinator?: any;
  health?: string;
  samples?: any[];
  tasks?: any[];
  documents?: any[];
  leadTimeDays?: number;
  createdAt?: string;
  
  users?: any[];
  vendorInvitations?: any[];
  
  // Legacy / UI helpers
  samples_count?: number;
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
  type?: string;
  priority: string;
  status: string;
  dueDate?: string;
  isClientVisible?: boolean;
  blockedReason?: string;
  
  assignee?: any;
  project?: any;
  sample?: any;
  approval?: any;
  revision?: any;
  vendor?: any;
  dependencies?: any[];
  dependentOnMe?: any[];
  
  createdAt?: string;

  // Legacy fallback props
  assignee_initials?: string;
  due_date?: string;
  project_id?: string;
  project_name?: string;
  sample_id?: string;
  sample_name?: string;
  created_at?: string;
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
  type: 'SPEC_SHEET' | 'APPROVAL_EXPORT' | 'QA_REPORT' | 'VENDOR_DOCUMENT' | 'COMPLIANCE' | 'INVOICE' | 'SHIPPING' | 'REVISION_SNAPSHOT' | 'OTHER';
  s3Key: string;
  bucket: string;
  mimeType: string;
  sizeBytes: number;
  version: number;
  visibility: 'INTERNAL' | 'CLIENT_VISIBLE' | 'VENDOR_VISIBLE';
  status: 'ACTIVE' | 'ARCHIVED' | 'LOCKED' | 'PENDING_APPROVAL';
  checksum?: string | null;
  hash?: string | null;
  archivedAt?: string | null;
  uploadedById?: string | null;
  uploadedBy?: any;
  sampleId?: string | null;
  sample?: any;
  projectId?: string | null;
  project?: any;
  approvalId?: string | null;
  approval?: any;
  revisionId?: string | null;
  revision?: any;
  vendorId?: string | null;
  vendor?: any;
  parentId?: string | null;
  parent?: any;
  versions?: any[];
  createdAt: string;
  updatedAt: string;

  // Legacy/fallbacks
  size?: string;
  sample_id?: string;
  sample_name?: string;
  project_id?: string;
  project_name?: string;
  generated_at?: string;
  generated_by?: string;
  url?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials?: string;
  avatar_color?: string;
  availability: string;
  isActive: boolean;
  activeTasksCount: number;
  overdueTasksCount: number;
  pendingApprovalsCount: number;
  projectsCount: number;
  workload: 'INACTIVE' | 'BLOCKED' | 'BALANCED' | 'BUSY' | 'OVERLOADED';
  lastActivity: string;
  
  // Legacy / fallbacks
  status?: string;
  last_active?: string;
  tasks_count?: number;
  approvals_count?: number;
}
