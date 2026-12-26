/* Sem VITE_POSTHOG_KEY, nada é carregado. O modo "always" não grava
   cookie nem localStorage, e só funciona com "Enable cookieless
   tracking" ligado no projeto do PostHog: sem isso, os eventos são
   descartados. */
const key = import.meta.env.VITE_POSTHOG_KEY;

if (key) {
  import('posthog-js').then(({ default: posthog }) =>
    posthog.init(key, {
      defaults: '2026-08-30',
      cookieless_mode: 'always',
    }),
  );
}
