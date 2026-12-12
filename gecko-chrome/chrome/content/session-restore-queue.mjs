// SPDX-License-Identifier: MPL-2.0

// A streaming document can stay blank and keep loading indefinitely.
const FIRST_PAINT_TIMEOUT_MS = 10_000;
// A web app can paint its shell and finish loading the document while its
// first API requests are still in flight. Give those requests one head start.
const FOREGROUND_HEAD_START_MS = 450;

// Platform schedules first loads; Runtime remains the owner of every Session
// and its actual navigation state. A user-selected tab never waits in line.
export class SessionRestoreQueue {
  #queue = [];
  #running = new Set();
  #selected = null;
  #startupPending = false;
  #paintDeadline = null;
  #timer = null;
  #closed = false;
  #schedule;
  #cancel;
  #onError;
  #maxConcurrent;

  constructor({ hardwareConcurrency = 1,
    schedule = (task, delay = 0) => globalThis.setTimeout(task, delay),
    cancel = handle => globalThis.clearTimeout(handle),
    onError = error => console.error("Navis could not restore a tab", error) } = {}) {
    this.#schedule = schedule;
    this.#cancel = cancel;
    this.#onError = onError;
    // One automatic load per reported logical processor. Missing host
    // information retains the single-load fallback.
    this.#maxConcurrent = Number.isSafeInteger(hardwareConcurrency) && hardwareConcurrency > 0
      ? hardwareConcurrency : 1;
  }

  enqueue(sessions) {
    if (this.#closed || !sessions.length) return;
    this.#startupPending = true;
    this.#queue.push(...sessions);
  }

  pendingURL(session) {
    return session.state.pendingURL ?? null;
  }

  activate(session) {
    if (this.#closed) return false;
    this.#selected = session;
    if (this.#startupPending) {
      this.#startupPending = false;
      if (this.#queue.length > 1 && this.#maxConcurrent > 1) {
        this.#paintDeadline = this.#schedule(() => {
          this.#paintDeadline = null;
          this.#advance();
        }, FIRST_PAINT_TIMEOUT_MS);
      }
      // Native activation signals extension startup. Let its observers run
      // before dispatching the first restored request, even for one tab.
      this.#timer = this.#schedule(() => {
        this.#timer = null;
        if (this.#selected === session) this.load(session);
        else this.#advance();
      });
      return true;
    }
    return this.load(session);
  }

  painted(session, navigationId) {
    if (this.#paintDeadline === null || this.#selected !== session ||
        !navigationId || session.state.navigationId !== navigationId) return;
    this.#releaseForeground(session);
  }

  load(session) {
    if (this.#closed) return false;
    const url = this.pendingURL(session);
    if (url === null || this.#running.has(session)) {
      if (session === this.#selected && !this.#selectedLoading()) this.#releasePaintWait();
      this.#advance();
      return false;
    }
    this.#queue = this.#queue.filter(candidate => candidate !== session);
    if (session.state.closed) {
      this.remove(session);
      return false;
    }
    this.#running.add(session);
    try {
      session.open(url);
    } catch (error) {
      // Retain an address rejected before navigation so saving or selecting
      // this tab cannot silently replace it with about:blank. Do not retry it
      // automatically in a tight loop.
      this.#running.delete(session);
      if (session === this.#selected) this.#releasePaintWait();
      this.#onError(error);
    }
    this.update(session);
    return true;
  }

  update(session) {
    if (this.#closed) return;
    if (session.state.closed) {
      this.remove(session);
      return;
    }
    if ((!session.state.loading && session.state.navigationId) || session.state.crashed) {
      this.#running.delete(session);
      if (session === this.#selected && this.#paintDeadline !== null) {
        this.#releaseForeground(session);
        return;
      }
    }
    this.#advance();
  }

  remove(session) {
    this.#queue = this.#queue.filter(candidate => candidate !== session);
    this.#running.delete(session);
    if (this.#selected === session) {
      this.#selected = null;
      this.#releasePaintWait();
    }
    this.#advance();
  }

  close() {
    this.#closed = true;
    this.#releasePaintWait();
    if (this.#timer !== null) this.#cancel(this.#timer);
    this.#timer = null;
    this.#queue = [];
    this.#running.clear();
    // The final window snapshot still needs the unopened URLs.
  }

  #releasePaintWait() {
    if (this.#paintDeadline === null) return;
    this.#cancel(this.#paintDeadline);
    this.#paintDeadline = null;
  }

  #releaseForeground(session) {
    this.#releasePaintWait();
    const { url, crashed, failureCode } = session.state;
    const webPage = !crashed && !failureCode && /^https?:/u.test(url);
    this.#advance(webPage ? FOREGROUND_HEAD_START_MS : 0);
  }

  #advance(delay = 0) {
    if (this.#closed || this.#startupPending || this.#paintDeadline !== null ||
        this.#timer !== null || !this.#hasCapacity() || !this.#queue.length) return;
    this.#timer = this.#schedule(() => {
      this.#timer = null;
      if (this.#closed || !this.#hasCapacity()) return;
      while (this.#queue.length) {
        const session = this.#queue.shift();
        if (this.pendingURL(session) !== null && !session.state.closed) {
          this.load(session);
          break;
        }
      }
    }, delay);
  }

  #hasCapacity() {
    // The foreground may be an ordinary navigation outside this queue. Count
    // it once, and let explicit user selections bypass the automatic ceiling.
    const foreground = this.#selectedLoading() && !this.#running.has(this.#selected) ? 1 : 0;
    return this.#running.size + foreground < this.#maxConcurrent;
  }

  #selectedLoading() {
    return this.#selected?.state.loading && !this.#selected.state.crashed;
  }
}
