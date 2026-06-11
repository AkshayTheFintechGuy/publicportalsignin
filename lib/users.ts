import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export type UserProfile = {
  id: string;
  provider: string;
  providerAccountId?: string;
  githubId: string;
  githubName: string;
  githubEmail: string;
  displayName: string;
  email: string;
  phone: string;
  organization: string;
  jobTitle: string;
  department: string;
  location: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
};

export type EditableUserProfile = Pick<
  UserProfile,
  | "displayName"
  | "email"
  | "phone"
  | "organization"
  | "jobTitle"
  | "department"
  | "location"
  | "notes"
>;

const dataDirectory = path.join(process.cwd(), "data");
const usersFilePath = path.join(dataDirectory, "users.json");

async function readUsersFile() {
  try {
    const file = await readFile(usersFilePath, "utf8");
    return JSON.parse(file) as UserProfile[];
  } catch {
    return [];
  }
}

async function writeUsersFile(users: UserProfile[]) {
  await mkdir(dataDirectory, { recursive: true });
  await writeFile(usersFilePath, JSON.stringify(users, null, 2));
}

function normalizeText(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function profileFromFormData(formData: FormData): EditableUserProfile {
  return {
    displayName: normalizeText(formData.get("displayName")),
    email: normalizeText(formData.get("email")),
    phone: normalizeText(formData.get("phone")),
    organization: normalizeText(formData.get("organization")),
    jobTitle: normalizeText(formData.get("jobTitle")),
    department: normalizeText(formData.get("department")),
    location: normalizeText(formData.get("location")),
    notes: normalizeText(formData.get("notes")),
  };
}

export async function upsertUserFromLogin(user: {
  id?: string;
  email?: string | null;
  name?: string | null;
  provider?: string;
  providerAccountId?: string;
}) {
  const users = await readUsersFile();
  const now = new Date().toISOString();
  const userId = user.id || user.email || user.providerAccountId || "unknown";
  const existingUser = users.find((profile) => profile.id === userId);
  const githubName = user.name || "Not provided";
  const githubEmail = user.email || "Not available from GitHub";

  if (existingUser) {
    const updatedUser: UserProfile = {
      ...existingUser,
      provider: user.provider || existingUser.provider,
      providerAccountId: user.providerAccountId || existingUser.providerAccountId,
      githubName,
      githubEmail,
      displayName: existingUser.displayName || githubName,
      email: existingUser.email || githubEmail,
      updatedAt: now,
      lastLoginAt: now,
    };

    await writeUsersFile(
      users.map((profile) => (profile.id === userId ? updatedUser : profile)),
    );
    return updatedUser;
  }

  const newUser: UserProfile = {
    id: userId,
    provider: user.provider || "github",
    providerAccountId: user.providerAccountId,
    githubId: userId,
    githubName,
    githubEmail,
    displayName: githubName,
    email: githubEmail,
    phone: "",
    organization: "",
    jobTitle: "",
    department: "",
    location: "",
    notes: "",
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };

  await writeUsersFile([newUser, ...users]);
  return newUser;
}

export async function getUserProfile(userId: string) {
  const users = await readUsersFile();
  return users.find((profile) => profile.id === userId) || null;
}

export async function updateUserProfile(
  userId: string,
  updates: EditableUserProfile,
) {
  const users = await readUsersFile();
  const existingUser = users.find((profile) => profile.id === userId);

  if (!existingUser) {
    return null;
  }

  const updatedUser: UserProfile = {
    ...existingUser,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  await writeUsersFile(
    users.map((profile) => (profile.id === userId ? updatedUser : profile)),
  );

  return updatedUser;
}
