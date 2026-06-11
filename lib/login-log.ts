import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type LoginSessionLog = {
  id: string;
  loginAt: string;
  provider: string;
  userId: string;
  name: string;
  email: string;
};

const logDirectory = path.join(process.cwd(), "data");
const logFilePath = path.join(logDirectory, "login-sessions.json");

async function readLoginLogFile() {
  try {
    const file = await readFile(logFilePath, "utf8");
    return JSON.parse(file) as LoginSessionLog[];
  } catch {
    return [];
  }
}

export async function recordLoginSession(entry: Omit<LoginSessionLog, "id">) {
  const existingLog = await readLoginLogFile();
  const nextLog: LoginSessionLog[] = [
    {
      id: crypto.randomUUID(),
      ...entry,
    },
    ...existingLog,
  ].slice(0, 50);

  await mkdir(logDirectory, { recursive: true });
  await writeFile(logFilePath, JSON.stringify(nextLog, null, 2));
}

export async function getLoginSessions() {
  return readLoginLogFile();
}
