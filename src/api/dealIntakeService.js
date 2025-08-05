// Simple client-side stubs for future backend integration

export async function saveDraftToServer(values) {
  // TODO: replace with real API call
  await new Promise((r) => setTimeout(r, 200));
  return { ok: true };
}

export async function loadDraftFromServer() {
  // TODO: replace with real API call
  await new Promise((r) => setTimeout(r, 200));
  return null; // return values object if found
}
