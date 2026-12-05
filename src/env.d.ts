interface ImportMetaEnv {
  // Solo servidor/build: sin prefijo PUBLIC_, Astro no las expone al cliente.
  readonly LISTENBRAINZ_USER?: string;
  readonly HEVY_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
