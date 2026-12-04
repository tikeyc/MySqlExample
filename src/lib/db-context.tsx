import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import bundledDemoResults from '../data/demo-results.json';
import bundledSnapshot from '../data/snapshot.json';
import type {
  Demo,
  DemoResult,
  DemoResultsFile,
  ServerStatus,
  Snapshot,
} from '../content/types';
import { compareVersions } from './format';
import { executeDemo, fetchLiveSnapshot, fetchStatus, initDatabase, RequestError, syncProject } from './api';

type ConnectionState = 'checking' | 'online' | 'offline';
type SourceMode = 'live' | 'snapshot';
type BusyAction = 'idle' | 'syncing' | 'initializing';

interface Notice {
  kind: 'success' | 'error' | 'info';
  title: string;
  detail?: string;
  at: number;
}

interface DatabaseContextValue {
  connection: ConnectionState;
  info: ServerStatus | null;
  mode: SourceMode;
  setMode: (mode: SourceMode) => void;
  snapshot: Snapshot;
  demoResults: DemoResultsFile;
  snapshotOrigin: 'bundled' | 'synced';
  serverVersion: string;
  busy: BusyAction;
  notice: Notice | null;
  dismissNotice: () => void;
  refreshStatus: () => Promise<void>;
  runDemo: (demo: Demo) => Promise<DemoResult>;
  syncToProject: () => Promise<boolean>;
  initializeDatabase: () => Promise<boolean>;
  liveSnapshot: Snapshot | null;
  refreshLiveSnapshot: () => Promise<Snapshot | null>;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

const initialSnapshot = bundledSnapshot as unknown as Snapshot;
const initialDemoResults = bundledDemoResults as unknown as DemoResultsFile;

function toErrorResult(demoId: string, code: string, message: string): DemoResult {
  return {
    ok: false,
    demoId,
    sets: [],
    error: { code, message },
    durationMs: 0,
  };
}

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [connection, setConnection] = useState<ConnectionState>('checking');
  const [info, setInfo] = useState<ServerStatus | null>(null);
  const [mode, setModeState] = useState<SourceMode>('snapshot');
  const [snapshot, setSnapshot] = useState<Snapshot>(initialSnapshot);
  const [demoResults, setDemoResults] = useState<DemoResultsFile>(initialDemoResults);
  const [snapshotOrigin, setSnapshotOrigin] = useState<'bundled' | 'synced'>('bundled');
  const [busy, setBusy] = useState<BusyAction>('idle');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [liveSnapshot, setLiveSnapshot] = useState<Snapshot | null>(null);
  const userChoseMode = useRef(false);

  const pushNotice = useCallback((noticeValue: Omit<Notice, 'at'>) => {
    setNotice({ ...noticeValue, at: Date.now() });
  }, []);

  const dismissNotice = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 8000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const refreshStatus = useCallback(async () => {
    setConnection((current) => (current === 'online' ? current : 'checking'));
    try {
      const status = await fetchStatus();
      setInfo(status);
      if (status.connected) {
        setConnection('online');
        if (!userChoseMode.current) setModeState('live');
      } else {
        setConnection('offline');
        if (!userChoseMode.current) setModeState('snapshot');
      }
    } catch {
      setInfo(null);
      setConnection('offline');
      if (!userChoseMode.current) setModeState('snapshot');
    }
  }, []);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const setMode = useCallback((next: SourceMode) => {
    userChoseMode.current = true;
    setModeState(next);
  }, []);

  const serverVersion = useMemo(() => {
    if (mode === 'live') return info?.version || demoResults.serverVersion || snapshot.serverVersion;
    return demoResults.serverVersion || snapshot.serverVersion;
  }, [mode, info, demoResults.serverVersion, snapshot.serverVersion]);

  const runDemo = useCallback(
    async (demo: Demo): Promise<DemoResult> => {
      if (demo.minVersion && !compareVersions(serverVersion, demo.minVersion)) {
        return toErrorResult(
          demo.id,
          'VERSION_REQUIRED',
          `该示例需要 MySQL ${demo.minVersion} 及以上版本，当前为 ${serverVersion || '未知版本'}`,
        );
      }

      if (mode === 'snapshot') {
        const captured = demoResults.results[demo.id];
        if (!captured) {
          return toErrorResult(
            demo.id,
            'SNAPSHOT_MISSING',
            '项目快照中没有这条示例的结果。连接本地 MySQL 实时执行，或点击右上角“同步到项目”重新生成快照。',
          );
        }
        return captured;
      }

      if (connection !== 'online') {
        return toErrorResult(demo.id, 'DB_OFFLINE', '本地 API 未连接，无法实时执行。请先启动 dev 服务，或切换到快照模式。');
      }

      try {
        const result = await executeDemo(demo.id);
        // 实时执行可能写入数据，让数据浏览与模型页下次进入时重新读取。
        setLiveSnapshot(null);
        return result;
      } catch (error) {
        const requestError = error instanceof RequestError ? error : null;
        if (requestError?.status === undefined) {
          setConnection('offline');
        }
        return toErrorResult(
          demo.id,
          requestError?.detail?.code || 'REQUEST_FAILED',
          requestError?.message || '执行请求失败',
        );
      }
    },
    [connection, demoResults, mode, serverVersion],
  );

  const syncToProject = useCallback(async () => {
    if (connection !== 'online') {
      pushNotice({ kind: 'error', title: '未连接本地 MySQL', detail: '请先启动 dev 服务并确认 MySQL 可用。' });
      return false;
    }
    setBusy('syncing');
    try {
      const result = await syncProject();
      setSnapshot(result.snapshot);
      setDemoResults(result.demoResults);
      setSnapshotOrigin('synced');
      setLiveSnapshot(null);
      setInfo((current) => (current ? { ...current, project: result.project ?? current.project } : current));
      const { summary } = result;
      pushNotice({
        kind: summary.failed > 0 ? 'info' : 'success',
        title: '已同步数据库到项目',
        detail: `快照 ${result.snapshot.tables.length} 张表 · 捕获 ${summary.captured} 条示例结果${
          summary.failed ? ` · ${summary.failed} 条失败` : ''
        }${summary.skipped ? ` · 跳过 ${summary.skipped} 条` : ''}`,
      });
      return true;
    } catch (error) {
      const requestError = error instanceof RequestError ? error : null;
      pushNotice({
        kind: 'error',
        title: '同步失败',
        detail: requestError?.message || '请检查 MySQL 连接与示例库初始化状态。',
      });
      return false;
    } finally {
      setBusy('idle');
    }
  }, [connection, pushNotice]);

  const initializeDatabase = useCallback(async () => {
    setBusy('initializing');
    try {
      const result = await initDatabase();
      setInfo(result.status);
      setConnection('online');
      setLiveSnapshot(null);
      pushNotice({
        kind: 'success',
        title: '示例库已重置',
        detail: `写入 ${result.counts.customers} 位客户、${result.counts.orders} 笔订单、${result.counts.orderItems} 条明细。如需更新项目快照，请点击“同步到项目”。`,
      });
      if (!userChoseMode.current) setModeState('live');
      return true;
    } catch (error) {
      const requestError = error instanceof RequestError ? error : null;
      pushNotice({
        kind: 'error',
        title: '初始化失败',
        detail: requestError?.message || '请确认本地 MySQL 已启动，账号密码可连接。',
      });
      return false;
    } finally {
      setBusy('idle');
    }
  }, [pushNotice]);

  const refreshLiveSnapshot = useCallback(async () => {
    if (connection !== 'online') return null;
    try {
      const next = await fetchLiveSnapshot();
      setLiveSnapshot(next);
      return next;
    } catch {
      return null;
    }
  }, [connection]);

  useEffect(() => {
    const onFocus = () => {
      if (connection === 'offline') void refreshStatus();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [connection, refreshStatus]);

  const value = useMemo<DatabaseContextValue>(
    () => ({
      connection,
      info,
      mode,
      setMode,
      snapshot,
      demoResults,
      snapshotOrigin,
      serverVersion,
      busy,
      notice,
      dismissNotice,
      refreshStatus,
      runDemo,
      syncToProject,
      initializeDatabase,
      liveSnapshot,
      refreshLiveSnapshot,
    }),
    [
      connection,
      info,
      mode,
      setMode,
      snapshot,
      demoResults,
      snapshotOrigin,
      serverVersion,
      busy,
      notice,
      dismissNotice,
      refreshStatus,
      runDemo,
      syncToProject,
      initializeDatabase,
      liveSnapshot,
      refreshLiveSnapshot,
    ],
  );

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseContextValue {
  const value = useContext(DatabaseContext);
  if (!value) throw new Error('useDatabase 必须在 DatabaseProvider 内使用');
  return value;
}
