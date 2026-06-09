/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_COPILOTKIT_THREADS_ENABLED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
