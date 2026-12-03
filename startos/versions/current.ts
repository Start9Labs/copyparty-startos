import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.20.28:1',
  releaseNotes: {
    en_US: `copyparty can now use StartOS shared volumes. Each volume you give it access to appears as a folder of the same name at the top of copyparty, read-only or writable as you granted it. Only the admin account can open them, even when Public Access is on. Renaming a volume moves its folder, and share links into it follow. Requires StartOS 0.4.3 or later.`,
    es_ES: `copyparty ahora puede usar los volúmenes compartidos de StartOS. Cada volumen al que le dé acceso aparece como una carpeta con el mismo nombre en la raíz de copyparty, de solo lectura o con escritura según el acceso que haya concedido. Solo la cuenta de administrador puede abrirlos, incluso con el acceso público activado. Al cambiar el nombre de un volumen, su carpeta cambia de nombre y los enlaces compartidos a ella lo siguen. Requiere StartOS 0.4.3 o posterior.`,
    de_DE: `copyparty kann jetzt geteilte StartOS-Volumes nutzen. Jedes Volume, auf das Sie ihm Zugriff geben, erscheint als gleichnamiger Ordner auf oberster Ebene von copyparty, schreibgeschützt oder beschreibbar, je nach gewährtem Zugriff. Nur das Administratorkonto kann sie öffnen, auch wenn der öffentliche Zugriff aktiviert ist. Wird ein Volume umbenannt, wandert sein Ordner mit, und Freigabelinks darauf folgen ihm. Erfordert StartOS 0.4.3 oder neuer.`,
    pl_PL: `copyparty może teraz korzystać z woluminów współdzielonych StartOS. Każdy wolumin, do którego przyznasz mu dostęp, pojawia się jako folder o tej samej nazwie na najwyższym poziomie copyparty, tylko do odczytu lub z zapisem, zgodnie z przyznanym dostępem. Otworzyć je może tylko konto administratora, nawet przy włączonym dostępie publicznym. Zmiana nazwy woluminu przenosi jego folder, a linki udostępniania do niego podążają za nim. Wymaga StartOS 0.4.3 lub nowszego.`,
    fr_FR: `copyparty peut désormais utiliser les volumes partagés de StartOS. Chaque volume auquel vous lui donnez accès apparaît comme un dossier du même nom à la racine de copyparty, en lecture seule ou en écriture selon l’accès accordé. Seul le compte administrateur peut les ouvrir, même lorsque l’accès public est activé. Renommer un volume déplace son dossier, et les liens de partage vers celui-ci le suivent. Nécessite StartOS 0.4.3 ou ultérieur.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
