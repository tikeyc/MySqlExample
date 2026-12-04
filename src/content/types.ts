export type DemoCapture = 'rollback' | 'direct' | 'none';

export interface Topic {
  slug: string;
  title: string;
  titleEn: string;
  icon: string;
  level: string;
  description: string;
}

export interface Demo {
  id: string;
  topic: string;
  title: string;
  description: string;
  statements: string[];
  capture: DemoCapture;
  minVersion?: string;
  expectError?: boolean;
  tags?: string[];
  note?: string;
}

export interface DemosCatalog {
  topics: Topic[];
  demos: Demo[];
}

export interface SnapshotColumn {
  name: string;
  type: string;
  nullable: boolean;
  key: string;
  default: string | number | null;
  extra: string;
  comment: string;
}

export type CellValue = string | number | null;

export interface TableSnapshot {
  name: string;
  comment: string;
  rowCount: number;
  columns: SnapshotColumn[];
  rows: CellValue[][];
}

export interface SnapshotRelation {
  table: string;
  column: string;
  refTable: string;
  refColumn: string;
  constraint: string;
}

export interface SnapshotView {
  name: string;
  definition: string;
}

export interface Snapshot {
  generatedAt: string;
  serverVersion: string;
  database: string;
  tables: TableSnapshot[];
  views: SnapshotView[];
  relations: SnapshotRelation[];
}

export interface ResultColumn {
  name: string;
  type: string;
  numeric: boolean;
}

export interface RowsResultSet {
  kind: 'rows';
  statement: string;
  columns: ResultColumn[];
  rowCount: number;
  rows: CellValue[][];
}

export interface AffectedResultSet {
  kind: 'affected';
  statement: string;
  affectedRows: number;
  changedRows: number;
  insertId: number;
  info: string;
}

export interface InfoResultSet {
  kind: 'info';
  statement: string;
  message: string;
}

export type ResultSet = RowsResultSet | AffectedResultSet | InfoResultSet;

export interface ApiError {
  code: string;
  errno?: number;
  sqlState?: string;
  message: string;
}

export interface DemoResult {
  ok: boolean;
  demoId?: string;
  sets: ResultSet[];
  durationMs?: number;
  executedAt?: string;
  capture?: string;
  error?: ApiError;
}

export interface DemoResultsFile {
  generatedAt: string;
  serverVersion: string;
  database: string;
  results: Record<string, DemoResult>;
}

export interface ProjectFilesMeta {
  'snapshot.json': { mtime: string; size: number } | null;
  'demo-results.json': { mtime: string; size: number } | null;
}

export interface ServerStatus {
  connected: boolean;
  version: string | null;
  database: string;
  serverTime: string | null;
  tableCount: number;
  initialized: boolean;
  error: ApiError | null;
  project: ProjectFilesMeta;
}

export interface SyncSummary {
  captured: number;
  failed: number;
  skipped: number;
  failedIds: string[];
  skippedDemos: { id: string; reason: string }[];
  total: number;
}

export interface SyncResponse {
  ok: boolean;
  snapshot: Snapshot;
  demoResults: DemoResultsFile;
  summary: SyncSummary;
  project?: ProjectFilesMeta;
  error?: ApiError;
}
