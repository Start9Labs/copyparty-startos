import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.20.29:0',
  releaseNotes: {
    en_US: `Updated copyparty to 1.20.29. Fixes a crash in the Markdown editor. [Full release notes](https://github.com/9001/copyparty/releases/tag/v1.20.29)`,
    es_ES: `Se actualizó copyparty a 1.20.29. Corrige un fallo del editor de Markdown. [Notas completas](https://github.com/9001/copyparty/releases/tag/v1.20.29)`,
    de_DE: `copyparty auf 1.20.29 aktualisiert. Behebt einen Absturz im Markdown-Editor. [Vollständige Versionshinweise](https://github.com/9001/copyparty/releases/tag/v1.20.29)`,
    pl_PL: `Zaktualizowano copyparty do 1.20.29. Naprawia awarię edytora Markdown. [Pełne informacje o wydaniu](https://github.com/9001/copyparty/releases/tag/v1.20.29)`,
    fr_FR: `copyparty mis à jour vers 1.20.29. Corrige un plantage de l'éditeur Markdown. [Notes de version complètes](https://github.com/9001/copyparty/releases/tag/v1.20.29)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
