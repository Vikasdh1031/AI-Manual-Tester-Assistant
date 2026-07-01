export interface User {
  id: number
  username: string
  email: string
  fullName: string
  role: string
  active: boolean
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export interface Requirement {
  id: number
  title: string
  rawContent: string
  contentType: string
  originalFilename?: string
  status: 'PENDING' | 'ANALYZED' | 'FAILED'
  extractedFeatures: ExtractedFeature[]
  createdAt: string
  updatedAt: string
}

export interface ExtractedFeature {
  id: number
  featureType: 'FEATURE' | 'BUSINESS_RULE' | 'VALIDATION_POINT' | 'DEPENDENCY' | 'RISK' | 'ACCEPTANCE_CRITERIA'
  title: string
  description: string
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  orderIndex: number
}

export interface TestCaseStep {
  id?: number
  stepNumber: number
  action: string
  testData?: string
  expectedOutcome?: string
}

export interface TestCase {
  id: number
  testCaseIdDisplay: string
  title: string
  description?: string
  preconditions?: string
  expectedResult: string
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  severity: 'BLOCKER' | 'CRITICAL' | 'MAJOR' | 'MINOR' | 'TRIVIAL'
  category?: string
  type: string
  estimatedTimeMinutes: number
  version: number
  status: string
  requirementId?: number
  steps: TestCaseStep[]
  createdAt: string
  updatedAt: string
}

export interface TestExecution {
  id: number
  title: string
  description?: string
  environment?: string
  browser?: string
  os?: string
  buildVersion?: string
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABORTED'
  totalCases: number
  passed: number
  failed: number
  blocked: number
  notExecuted: number
  startedAt: string
  completedAt?: string
  results: TestExecutionResult[]
}

export interface TestExecutionResult {
  id: number
  testCaseId: number
  testCaseIdDisplay: string
  testCaseTitle: string
  status: 'PASS' | 'FAIL' | 'BLOCKED' | 'NOT_EXECUTED'
  notes?: string
  actualResult?: string
  executionTimeSeconds?: number
  executedAt: string
}

export interface BugReport {
  id: number
  bugIdDisplay: string
  title: string
  description: string
  stepsToReproduce?: string
  expectedBehavior?: string
  actualBehavior?: string
  severity: 'BLOCKER' | 'CRITICAL' | 'MAJOR' | 'MINOR' | 'TRIVIAL'
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'WONT_FIX'
  environment?: string
  browser?: string
  os?: string
  buildVersion?: string
  suggestedRootCause?: string
  aiGenerated: boolean
  createdAt: string
  updatedAt: string
}

export interface DashboardStats {
  totalRequirements: number
  totalTestCases: number
  totalExecutions: number
  totalBugs: number
  openBugs: number
  totalPassed: number
  totalFailed: number
  recentExecutions: RecentExecution[]
  recentBugs: RecentBug[]
}

export interface RecentExecution {
  id: number
  title: string
  status: string
  passed: number
  failed: number
  totalCases: number
  startedAt: string
}

export interface RecentBug {
  id: number
  bugIdDisplay: string
  title: string
  severity: string
  status: string
  createdAt: string
}

export interface CoverageReport {
  requirementId: number
  requirementTitle: string
  totalTestCases: number
  coveragePercentage: number
  summary: string
  missingBoundaryTests: number
  missingNegativeTests: number
  missingSecurityTests: number
  missingAccessibilityTests: number
  missingCompatibilityTests: number
  missingPerformanceTests: number
  missingLocalizationTests: number
  suggestions: CoverageSuggestion[]
  coveredAreas: string[]
  uncoveredAreas: string[]
  testCasesByType: Record<string, number>
}

export interface CoverageSuggestion {
  type: string
  title: string
  description: string
  priority: string
}

export interface ScreenshotAnalysis {
  summary: string
  issues: UIIssue[]
  bugDraft: BugDraft
}

export interface UIIssue {
  type: string
  title: string
  description: string
  severity: string
  location: string
}

export interface BugDraft {
  title: string
  description: string
  stepsToReproduce?: string
  expectedBehavior?: string
  actualBehavior?: string
  severity?: string
  priority?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  createdAt?: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}
