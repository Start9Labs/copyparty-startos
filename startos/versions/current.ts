import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.20.29:1',
  releaseNotes: {
    en_US: `copyparty can now use StartOS shared volumes. Each volume you give it access to appears as a folder of the same name at the top of copyparty, read-only or writable as you granted it. Public Access does not grant access to shared volumes. Renaming a volume moves its folder, and share links into it follow. copyparty never follows a symbolic link out of a shared volume, and no longer follows one from its own storage to anything outside its folders. Requires StartOS 0.4.3 or later.`,
    es_ES: `copyparty ahora puede usar los volúmenes compartidos de StartOS. Cada volumen al que le dé acceso aparece como una carpeta con el mismo nombre en la raíz de copyparty, de solo lectura o con escritura según el acceso que haya concedido. El acceso público no concede acceso a los volúmenes compartidos. Al cambiar el nombre de un volumen, su carpeta cambia de nombre y los enlaces compartidos a ella lo siguen. copyparty nunca sigue un enlace simbólico fuera de un volumen compartido, y ya no sigue uno desde su propio almacenamiento hacia nada fuera de sus carpetas. Requiere StartOS 0.4.3 o posterior.`,
    de_DE: `copyparty kann jetzt geteilte StartOS-Volumes nutzen. Jedes Volume, auf das Sie ihm Zugriff geben, erscheint als gleichnamiger Ordner auf oberster Ebene von copyparty, schreibgeschützt oder beschreibbar, je nach gewährtem Zugriff. Der öffentliche Zugriff gilt nicht für geteilte Volumes. Wird ein Volume umbenannt, wandert sein Ordner mit, und Freigabelinks darauf folgen ihm. copyparty folgt nie einem symbolischen Link aus einem geteilten Volume heraus, und aus seinem eigenen Speicher nur noch in seine eigenen Ordner. Erfordert StartOS 0.4.3 oder neuer.`,
    pl_PL: `copyparty może teraz korzystać z woluminów współdzielonych StartOS. Każdy wolumin, do którego przyznasz mu dostęp, pojawia się jako folder o tej samej nazwie na najwyższym poziomie copyparty, tylko do odczytu lub z zapisem, zgodnie z przyznanym dostępem. Dostęp publiczny nie obejmuje woluminów współdzielonych. Zmiana nazwy woluminu przenosi jego folder, a linki udostępniania do niego podążają za nim. copyparty nigdy nie podąża za dowiązaniem symbolicznym prowadzącym poza wolumin współdzielony, a z własnej pamięci już tylko do własnych folderów. Wymaga StartOS 0.4.3 lub nowszego.`,
    fr_FR: `copyparty peut désormais utiliser les volumes partagés de StartOS. Chaque volume auquel vous lui donnez accès apparaît comme un dossier du même nom à la racine de copyparty, en lecture seule ou en écriture selon l’accès accordé. L’accès public ne s’applique pas aux volumes partagés. Renommer un volume déplace son dossier, et les liens de partage vers celui-ci le suivent. copyparty ne suit jamais un lien symbolique qui sort d’un volume partagé, et ne suit plus un lien de son propre stockage vers l’extérieur de ses dossiers. Nécessite StartOS 0.4.3 ou ultérieur.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
