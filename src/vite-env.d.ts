/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH0_DOMAIN: string;
  readonly VITE_AUTH0_CLIENT_ID: string;
  readonly VITE_AUTH0_AUDIENCE: string;
  /** Empty in mock mode: requests go to same-origin `/api/*` and the service worker answers. */
  readonly VITE_BACKEND_URL: string;
  /** Cloud name of the Cloudinary account that hosts every image. */
  readonly VITE_CLOUDINARY_CLOUD_NAME: string;
  /** "mock" (default) starts the in-browser API; "remote" talks to VITE_BACKEND_URL. */
  readonly VITE_API_MODE?: "mock" | "remote";
  /** Only needed if a workbook is hosted on Google Drive; Cloudinary-hosted PDFs never use it. */
  readonly VITE_GDRIVE_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
