import { errorText } from '#lib/api/client.js';
export function resource<T>() {
  let data = $state<T>();
  let error = $state('');
  let loading = $state(false);
  let controller: AbortController | undefined;
  return {
    get data() {
      return data;
    },
    get error() {
      return error;
    },
    get loading() {
      return loading;
    },
    abort() {
      controller?.abort();
    },
    async load(loader: (signal: AbortSignal) => Promise<T>) {
      controller?.abort();
      const own = new AbortController();
      controller = own;
      loading = true;
      error = '';
      try {
        const next = await loader(own.signal);
        if (!own.signal.aborted) data = next;
      } catch (e) {
        if (!own.signal.aborted) error = errorText(e);
      } finally {
        if (!own.signal.aborted) loading = false;
      }
    },
  };
}
