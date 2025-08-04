declare module "*.vue" {
  import { DefineComponent } from "vue";
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

/// <reference types="vite/client" />

interface ImportMetaEnv {
  VITE_FRONTIFY_LIBRARY_ID: string;
  VITE_FRONTIFY_CLIENT_ID: string;
  VITE_FRONTIFY_PROJECT_ID: string;
  VITE_FRONTIFY_DOMAIN: string;
}

interface ImportMeta {
  env: ImportMetaEnv;
}
