const SESSION_PREFIX = 'session:';
const USER_SESSIONS_PREFIX = 'user_sessions:';
const MAX_DEVICES = 3;

export interface DeviceInfo {
  browser: string;
  os: string;
  device: string;
  ip: string;
  location?: string;
}

export interface SessionData {
  userId: string;
  deviceInfo: DeviceInfo;
  createdAt: number;
  active: boolean;
  lastActive?: number;
  isTemp?: boolean;
}

/* -----------------------------------------------------------
   NORMALIZE USER ID
------------------------------------------------------------ */
function normalizeUserId(userId: string): string {
  return encodeURIComponent(decodeURIComponent(userId));
}

/* -----------------------------------------------------------
   MEMORY STORE (GLOBAL-PERSISTENT FIX)
------------------------------------------------------------ */

class MemoryStore {
  private store: Map<string, { value: string; expiry?: number }> = new Map();
  private sets: Map<string, Set<string>> = new Map();

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiry && item.expiry < Date.now()) {
      console.log("🗑 MemoryStore: expired key removed =>", key);
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async setex(key: string, seconds: number, value: string): Promise<void> {
    const expiry = Date.now() + seconds * 1000;
    console.log("MemoryStore.setex:", { key, seconds, expiry, value });
    this.store.set(key, { value, expiry });
  }

  async del(key: string): Promise<void> {
    console.log("MemoryStore.del:", key);
    this.store.delete(key);
  }

  async sadd(key: string, value: string) {
    console.log("MemoryStore.sadd:", { key, value });

    if (!this.sets.has(key)) {
      this.sets.set(key, new Set());
    }
    this.sets.get(key)!.add(value);
  }

  async srem(key: string, value: string) {
    console.log("MemoryStore.srem:", { key, value });

    const set = this.sets.get(key);
    if (set) {
      set.delete(value);
      if (set.size === 0) {
        console.log("MemoryStore: removing empty set:", key);
        this.sets.delete(key);
      }
    }
  }

  async smembers(key: string) {
    const set = this.sets.get(key);
    console.log("MemoryStore.smembers:", { key, set: set ? [...set] : [] });
    return set ? [...set] : [];
  }

  async expire(key: string, seconds: number) {
    console.log("MemoryStore.expire:", { key, seconds });
    const item = this.store.get(key);
    if (item) item.expiry = Date.now() + seconds * 1000;
  }
}

/* -----------------------------------------------------------
   GLOBAL MEMORY STORE INSTANCE
------------------------------------------------------------ */

declare global {
  var __memoryStore: MemoryStore | undefined;
}

const memoryStore =
  global.__memoryStore ?? (global.__memoryStore = new MemoryStore());

/* -----------------------------------------------------------
   SESSION MANAGER
------------------------------------------------------------ */

export class SessionManager {

  /* ==========================================================
   CREATE SESSION (with debug)
  ========================================================== */
  static async createSession(userId: string, sessionId: string, deviceInfo: DeviceInfo) {
    try {
      const safeUserId = normalizeUserId(userId);

      const sessionKey = `${SESSION_PREFIX}${sessionId}`;
      const userSessionsKey = `${USER_SESSIONS_PREFIX}${safeUserId}`;

      console.log("\n===================== CREATE SESSION =====================");
      console.log("Raw userId:", userId);
      console.log("Normalized userId:", safeUserId);
      console.log("Session key:", sessionKey);
      console.log("User sessions key:", userSessionsKey);
      console.log("Incoming sessionId:", sessionId);

      const isTemp = sessionId.startsWith("temp_");
      const expiry = isTemp ? 3600 : 86400;

      // Get existing sessions
      const existingIds = await memoryStore.smembers(userSessionsKey);
      const regularSessions = existingIds.filter(id => !id.startsWith("temp_"));

      console.log("Existing sessions:", existingIds);
      console.log("Regular sessions:", regularSessions);

      if (regularSessions.length >= MAX_DEVICES && !isTemp) {
        console.log("❌ Max devices exceeded!");
        return { success: false, exceeded: true, currentSessions: existingIds };
      }

      const sessionData: SessionData = {
        userId: safeUserId,
        deviceInfo,
        createdAt: Date.now(),
        lastActive: Date.now(),
        active: true,
        isTemp
      };

      console.log("Storing session data:", sessionData);

      await memoryStore.setex(sessionKey, expiry, JSON.stringify(sessionData));
      await memoryStore.sadd(userSessionsKey, sessionId);
      await memoryStore.expire(userSessionsKey, expiry);

      console.log("✅ Session created!");

      return { success: true, exceeded: false, tempSession: isTemp };

    } catch (error) {
      console.error("❌ Error creating session:", error);
      return { success: false, exceeded: false };
    }
  }

  /* ==========================================================
   GET USER SESSIONS (SUPER DEBUG)
  ========================================================== */
  static async getUserSessions(userId: string) {
    try {
      const safeUserId = normalizeUserId(userId);
      const userSessionsKey = `${USER_SESSIONS_PREFIX}${safeUserId}`;

      console.log("\n===================== GET USER SESSIONS =====================");
      console.log("Raw userId:", userId);
      console.log("Normalized userId:", safeUserId);
      console.log("Sessions key:", userSessionsKey);

      const sessionIds = await memoryStore.smembers(userSessionsKey);
      console.log("🔍 Stored session IDs:", sessionIds);

      const sessions: Array<SessionData & { sessionId: string }> = [];

      for (const id of sessionIds) {
        console.log(`\n--- Checking sessionId: ${id} ---`);

        const sessionKey = `${SESSION_PREFIX}${id}`;
        console.log("Session key:", sessionKey);

        const raw = await memoryStore.get(sessionKey);
        console.log("Raw session value:", raw);

        if (!raw) {
          console.log("⚠️ Missing or expired session, removing from set...");
          await memoryStore.srem(userSessionsKey, id);
          continue;
        }

        try {
          const parsed = JSON.parse(raw);
          console.log("Parsed session:", parsed);
          sessions.push({ sessionId: id, ...parsed });

        } catch (parseErr) {
          console.error("❌ Failed to parse session JSON for:", id, parseErr);
        }
      }

      console.log("\nFinal session list:", sessions);
      console.log("=============================================================\n");

      return sessions.sort((a, b) => b.createdAt - a.createdAt);

    } catch (error) {
      console.error("❌ Error getting sessions:", error);
      return [];
    }
  }

  /* ==========================================================
   REMOVE SESSION
  ========================================================== */
  static async removeSession(userId: string, sessionId: string) {
    try {
      const safeUserId = normalizeUserId(userId);

      const userSessionsKey = `${USER_SESSIONS_PREFIX}${safeUserId}`;
      const sessionKey = `${SESSION_PREFIX}${sessionId}`;

      console.log("\n🗑 Removing session:", { sessionKey, userSessionsKey });

      await memoryStore.del(sessionKey);
      await memoryStore.srem(userSessionsKey, sessionId);

    } catch (error) {
      console.error("❌ Error removing session:", error);
    }
  }

  /* ==========================================================
   FORCE LOGOUT OLDEST
  ========================================================== */
  static async forceLogoutOldestSession(userId: string) {
    const sessions = await this.getUserSessions(userId);
    const regular = sessions.filter(s => !s.isTemp);

    if (!regular.length) return null;

    const oldest = regular.toSorted((a, b) => a.createdAt - b.createdAt)[0];
    await this.removeSession(userId, oldest.sessionId);

    return oldest;
  }

  /* ==========================================================
   CLEANUP TEMP
  ========================================================== */
  static async cleanupTempSessions(userId: string) {
    const sessions = await this.getUserSessions(userId);
    for (const s of sessions.filter(s => s.isTemp)) {
      await this.removeSession(userId, s.sessionId);
    }
  }
}
