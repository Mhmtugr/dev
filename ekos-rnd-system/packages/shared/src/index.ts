// ============== USER ENUMS ==============
export enum UserRole {
  ADMIN = 'ADMIN',
  PM = 'PM',
  ENGINEER = 'ENGINEER',
  VIEWER = 'VIEWER',
}

// ============== PROJECT ENUMS ==============
export enum ProjectStatus {
  PLANNING = 'PLANNING',
  ACTIVE = 'ACTIVE',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ProjectPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

// ============== PHASE ENUMS ==============
export enum PhaseStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  BLOCKED = 'BLOCKED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

// ============== TEST ENUMS ==============
export enum TestResult {
  SUCCESS = 'SUCCESS',
  FAIL = 'FAIL',
  WAIT = 'WAIT',
}

// ============== AUDIT ENUMS ==============
export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

// ============== API RESPONSE TYPES ==============
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data?: T;
}

// ============== AUTH TYPES ==============
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  fullName: string;
  role: UserRole;
  tenantId: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

// ============== ENTITIES ==============
export interface UserEntity {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  tenantId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectEntity {
  id: string;
  projectNo: string;
  name: string;
  description?: string;
  type?: string;
  requester?: string;
  pmId: string;
  tenantId: string;
  startDate: Date;
  deadline: Date;
  status: ProjectStatus;
  priority: ProjectPriority;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectPhaseEntity {
  id: string;
  projectId: string;
  phaseName: string;
  responsibleId: string;
  tenantId: string;
  startDate: Date;
  endDate: Date;
  completionPct: number;
  status: PhaseStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TechnicalTestEntity {
  id: string;
  projectId: string;
  testName: string;
  laboratory?: string;
  tenantId: string;
  testDate: Date;
  result: TestResult;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLogEntity {
  id: string;
  userId: string;
  action: AuditAction;
  tableName: string;
  recordId: string;
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
  tenantId: string;
  createdAt: Date;
}

// ============== DTO / REQUEST TYPES ==============
export interface CreateProjectRequest {
  projectNo: string;
  name: string;
  description?: string;
  type?: string;
  requester?: string;
  pmId: string;
  startDate: string;
  deadline: string;
  priority?: ProjectPriority;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  type?: string;
  requester?: string;
  pmId?: string;
  startDate?: string;
  deadline?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
}

export interface CreatePhaseRequest {
  phaseName: string;
  responsibleId: string;
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface UpdatePhaseRequest {
  phaseName?: string;
  responsibleId?: string;
  startDate?: string;
  endDate?: string;
  completionPct?: number;
  status?: PhaseStatus;
  notes?: string;
}

export interface CreateTestRequest {
  testName: string;
  laboratory?: string;
  testDate: string;
  result?: TestResult;
  notes?: string;
}

export interface UpdateTestRequest {
  testName?: string;
  laboratory?: string;
  testDate?: string;
  result?: TestResult;
  notes?: string;
}

// ============== WEBSOCKET EVENTS ==============
export interface CursorStartEvent {
  rowId: string;
  userId: string;
  userName: string;
}

export interface CursorEndEvent {
  rowId: string;
  userId: string;
}

export interface DataUpdateEvent {
  table: string;
  action: AuditAction;
  recordId: string;
  newValue: Record<string, any>;
}

export interface UsersOnlineEvent {
  count: number;
  users: Array<{ id: string; fullName: string; email: string }>;
}
