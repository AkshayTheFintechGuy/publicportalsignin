export type PortalUser = {
  id: string;
  email: string;
  name?: string | null;
};

export async function syncUserToSharePoint(_user: PortalUser) {
  // Placeholder for a future SharePoint sync.
  // Keep this empty for the MVP so no paid service or external setup is needed.
}
