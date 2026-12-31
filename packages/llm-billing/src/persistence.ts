/**
 * The persistence seams a cold scan reads through, targeting the current DSH
 * handle-based surface (`list` / `open` + `SessionHandle`, dsh 0.4). This
 * module is the only place that knows the handle shape; it is split out of
 * `today-spend.ts` so the scan strategies read one shape.
 * @module @rayadesu/dsh-llm-billing/persistence
 */

import type { SessionEvent, SessionId } from '@deepseek-ai/dsh-session'
import type { SessionPersistenceRevision } from '@deepseek-ai/dsh-session-persistence'
import { forkBoundaryOf } from './billing.ts'
import type { SessionLineage } from './session-lineage.ts'

export interface SessionHeaderSlice extends SessionLineage {
  /** Whether the session has a fork-inherited prefix. */
  readonly isSeeded?: boolean
  /**
   * Durable creation instant (epoch ms). The conversation read uses it to tell
   * whether a session's spend can span more than the queried day; it is also
   * part of the projection-cache record identity.
   */
  readonly createdAt?: number
}

/** Structural slice of a live session the scanner reads. */
export interface ScannerSession {
  readonly id: SessionId
  /** Materialize an immutable log snapshot; no args = the full current log. */
  snapshotEvents(fromSeq?: number, toSeqExclusive?: number): readonly SessionEvent[]
  /** The durable inherited-prefix length (0 for an unseeded session). */
  readonly inheritedEventCount?: number
  /** Durable header slice: fork flag plus lineage. */
  readonly header?: SessionHeaderSlice
}

/**
 * Read one live session's complete event log.
 * @param session - the live session to read.
 * @returns the session's full event log.
 */
export function liveSessionEvents(session: ScannerSession): readonly SessionEvent[] {
  return session.snapshotEvents()
}

/** Structural slice of a listed persisted session (the snapshot header is a full SessionHeader). */
export interface ScannerPersistedHeader extends SessionHeaderSlice {
  readonly id: SessionId
  /** Session format generation; part of the projection-cache record identity. */
  readonly version?: number
  /** Working directory recorded on the header; part of the projection-cache record identity. */
  readonly cwd?: string
}

/** One stored-session read: the full event log plus the durable inherited boundary. */
export interface ScannerPersistedRead {
  readonly events: readonly SessionEvent[]
  /** Inherited-prefix length (fork seed length); 0 for an unseeded session. */
  readonly seedLength: number
}

/** Handle-based persistence slice: service-level `list` / `open` + `SessionHandle`. */
export interface ScannerPersistenceHandle {
  list(): Promise<readonly { header: ScannerPersistedHeader; revision: SessionPersistenceRevision }[]>
  open(id: SessionId, access: 'read'): Promise<{
    readonly header?: SessionHeaderSlice
    /** The handle carries the exact inherited cut beside the header. */
    readonly inheritedEventCount?: number
    read(): Promise<{ readonly events: readonly SessionEvent[] }>
    close(): Promise<void>
  }>
}

/** The persistence service slice the scanner reads through. */
export type ScannerPersistence = ScannerPersistenceHandle

/**
 * List every stored session snapshot through the persistence service (`list`).
 * @param persistence - the persistence service slice.
 * @returns one snapshot per stored session.
 */
export function persistenceListSnapshots(
  persistence: ScannerPersistence,
): Promise<readonly { header: ScannerPersistedHeader; revision: SessionPersistenceRevision }[]> {
  return persistence.list()
}

/**
 * Read one stored session's complete event log and durable inherited boundary
 * through the persistence service (`open` + handle `read`; the handle is closed
 * after the read). Throws when the session does not exist.
 * @param persistence - the persistence service slice.
 * @param id - the stored session to read.
 * @returns the session's complete event log plus its inherited-prefix boundary.
 */
export async function persistenceInspect(
  persistence: ScannerPersistence,
  id: SessionId,
): Promise<ScannerPersistedRead> {
  const handle = await persistence.open(id, 'read')
  try {
    const { events } = await handle.read()
    return { events, seedLength: forkBoundaryOf(handle) }
  } finally {
    await handle.close()
  }
}
