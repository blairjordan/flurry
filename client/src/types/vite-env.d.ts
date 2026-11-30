/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_HTTP_LINK: string
  readonly VITE_WS_LINK: string
  readonly VITE_WORKTRAIL_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
