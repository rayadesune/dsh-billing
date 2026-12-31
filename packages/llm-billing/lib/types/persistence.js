/**
 * The persistence seams a cold scan reads through, targeting the current DSH
 * handle-based surface (`list` / `open` + `SessionHandle`, dsh 0.4). This
 * module is the only place that knows the handle shape; it is split out of
 * `today-spend.ts` so the scan strategies read one shape.
 * @module @rayadesu/dsh-llm-billing/persistence
 */
import { forkBoundaryOf } from "./billing.js";
/**
 * Read one live session's complete event log.
 * @param session - the live session to read.
 * @returns the session's full event log.
 */
export function liveSessionEvents(session) {
    return session.snapshotEvents();
}
/**
 * List every stored session snapshot through the persistence service (`list`).
 * @param persistence - the persistence service slice.
 * @returns one snapshot per stored session.
 */
export function persistenceListSnapshots(persistence) {
    return persistence.list();
}
/**
 * Read one stored session's complete event log and durable inherited boundary
 * through the persistence service (`open` + handle `read`; the handle is closed
 * after the read). Throws when the session does not exist.
 * @param persistence - the persistence service slice.
 * @param id - the stored session to read.
 * @returns the session's complete event log plus its inherited-prefix boundary.
 */
export async function persistenceInspect(persistence, id) {
    const handle = await persistence.open(id, 'read');
    try {
        const { events } = await handle.read();
        return { events, seedLength: forkBoundaryOf(handle) };
    }
    finally {
        await handle.close();
    }
}
//# sourceMappingURL=persistence.js.map