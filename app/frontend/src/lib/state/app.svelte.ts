import { api, ApiError, isRecord, errorText } from '#lib/api/client.js';
import type { Metadata, Draft, Health } from '#lib/types.js';
export const appState = $state({
  metadata: null as Metadata | null,
  metadataError: '',
  metadataLoading: false,
  health: null as Health | null,
  checks: null as Health['components'] | null,
  healthError: '',
  healthLoading: false,
  theme: 'light',
  collapsed: false,
  draft: null as Draft | null,
});
let metadataPromise: Promise<void> | undefined;
export function loadMetadata() {
  if (appState.metadata) return Promise.resolve();
  if (metadataPromise) return metadataPromise;
  appState.metadataLoading = true;
  appState.metadataError = '';
  metadataPromise = api.system
    .metadata()
    .then((r) => {
      appState.metadata = r.data;
    })
    .catch((e) => {
      appState.metadataError = errorText(e);
    })
    .finally(() => {
      appState.metadataLoading = false;
      metadataPromise = undefined;
    });
  return metadataPromise;
}
export async function loadHealth() {
  appState.healthLoading = true;
  try {
    const r = await api.system.health();
    appState.health = r.data;
    appState.checks = r.data.components;
    appState.healthError = '';
  } catch (e) {
    appState.health = null;
    appState.healthError = errorText(e);
    const first = e instanceof ApiError ? e.details[0] : undefined;
    appState.checks =
      isRecord(first) &&
      typeof first.api === 'boolean' &&
      typeof first.model === 'boolean' &&
      typeof first.database === 'boolean'
        ? { api: first.api, model: first.model, database: first.database }
        : null;
  } finally {
    appState.healthLoading = false;
  }
}
