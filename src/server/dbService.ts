import fs from "fs";
import path from "path";
import { User, FarmProfile, ScanHistory, Reminder } from "../types.js";

const DB_FILE_PATH = path.resolve(process.cwd(), "data", "db.json");

interface DatabaseSchema {
  users: User[];
  farms: FarmProfile[];
  scans: ScanHistory[];
  reminders: Reminder[];
}

function ensureDbDirectoryExists() {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadDb(): DatabaseSchema {
  ensureDbDirectoryExists();
  if (!fs.existsSync(DB_FILE_PATH)) {
    const initialDb: DatabaseSchema = {
      users: [],
      farms: [],
      scans: [],
      reminders: [],
    };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initialDb, null, 2), "utf8");
    return initialDb;
  }

  try {
    const content = fs.readFileSync(DB_FILE_PATH, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Failed to read database file, returning default schema", err);
    return { users: [], farms: [], scans: [], reminders: [] };
  }
}

function saveDb(db: DatabaseSchema) {
  ensureDbDirectoryExists();
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write to database file", err);
  }
}

export const dbService = {
  // Users
  getUserByEmailOrPhone(emailOrPhone: string): User | undefined {
    const db = loadDb();
    const cleanInput = emailOrPhone.trim().toLowerCase();
    return db.users.find(u => u.emailOrPhone.toLowerCase() === cleanInput);
  },

  createUser(emailOrPhone: string, name: string): User {
    const db = loadDb();
    const cleanInput = emailOrPhone.trim().toLowerCase();
    
    // Check if user already exists
    const existing = db.users.find(u => u.emailOrPhone.toLowerCase() === cleanInput);
    if (existing) {
      return existing;
    }

    const newUser: User = {
      id: "u_" + Math.random().toString(36).substring(2, 11),
      emailOrPhone: cleanInput,
      name: name.trim() || "Farmer",
    };

    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },

  getUserById(id: string): User | undefined {
    const db = loadDb();
    return db.users.find(u => u.id === id);
  },

  // Farm Profiles
  getFarms(userId: string): FarmProfile[] {
    const db = loadDb();
    return db.farms.filter(f => f.userId === userId);
  },

  createFarm(userId: string, farm: Omit<FarmProfile, "id" | "userId" | "createdAt">): FarmProfile {
    const db = loadDb();
    const newFarm: FarmProfile = {
      ...farm,
      id: "f_" + Math.random().toString(36).substring(2, 11),
      userId,
      createdAt: new Date().toISOString(),
    };
    db.farms.push(newFarm);
    saveDb(db);
    return newFarm;
  },

  getFarmById(farmId: string): FarmProfile | undefined {
    const db = loadDb();
    return db.farms.find(f => f.id === farmId);
  },

  updateFarm(userId: string, farmId: string, updated: Partial<Omit<FarmProfile, "id" | "userId" | "createdAt">>): FarmProfile | undefined {
    const db = loadDb();
    const index = db.farms.findIndex(f => f.id === farmId && f.userId === userId);
    if (index !== -1) {
      db.farms[index] = {
        ...db.farms[index],
        ...updated,
      };
      saveDb(db);
      return db.farms[index];
    }
    return undefined;
  },

  // Scans History
  getScans(userId: string, farmId?: string): ScanHistory[] {
    const db = loadDb();
    let userScans = db.scans.filter(s => s.userId === userId);
    if (farmId) {
      userScans = userScans.filter(s => s.farmId === farmId);
    }
    // Return newest scans first
    return userScans.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createScan(userId: string, scan: Omit<ScanHistory, "id" | "userId" | "createdAt">): ScanHistory {
    const db = loadDb();
    const newScan: ScanHistory = {
      ...scan,
      id: "s_" + Math.random().toString(36).substring(2, 11),
      userId,
      createdAt: new Date().toISOString(),
    };
    db.scans.push(newScan);
    saveDb(db);
    return newScan;
  },

  updateScanReminder(userId: string, scanId: string, reminderDays: number, reminderDate: string): boolean {
    const db = loadDb();
    const scanIndex = db.scans.findIndex(s => s.id === scanId && s.userId === userId);
    if (scanIndex !== -1) {
      db.scans[scanIndex].reminderScheduled = true;
      db.scans[scanIndex].reminderDays = reminderDays;
      db.scans[scanIndex].reminderDate = reminderDate;
      saveDb(db);
      return true;
    }
    return false;
  },

  // Reminders
  getReminders(userId: string): Reminder[] {
    const db = loadDb();
    return db.reminders.filter(r => r.userId === userId).sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
  },

  createReminder(userId: string, reminder: Omit<Reminder, "id" | "userId" | "createdAt" | "status">): Reminder {
    const db = loadDb();
    const newReminder: Reminder = {
      ...reminder,
      id: "rem_" + Math.random().toString(36).substring(2, 11),
      userId,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    db.reminders.push(newReminder);
    saveDb(db);
    return newReminder;
  },

  updateReminderStatus(userId: string, reminderId: string, status: "pending" | "completed"): boolean {
    const db = loadDb();
    const index = db.reminders.findIndex(r => r.id === reminderId && r.userId === userId);
    if (index !== -1) {
      db.reminders[index].status = status;
      saveDb(db);
      return true;
    }
    return false;
  }
};
