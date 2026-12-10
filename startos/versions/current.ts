import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.20.29:1',
  releaseNotes: {
    en_US: `copyparty can now use StartOS shared volumes. Each volume you give it access to appears as a folder of the same name at the top of copyparty, for the admin account only. A read-only grant lets you browse and download; a read/write grant also lets you upload. Deleting, renaming, moving and creating share links are disabled on shared volumes. Public Access does not apply to shared volumes. Renaming a volume renames its folder. Requires StartOS 0.4.3 or later.`,
    es_ES: `copyparty ahora puede usar los volúmenes compartidos de StartOS. Cada volumen al que le dé acceso aparece como una carpeta con el mismo nombre en la raíz de copyparty, solo para la cuenta de administrador. Con acceso de solo lectura puede explorar y descargar; con acceso de lectura y escritura también puede subir archivos. No se permite eliminar, renombrar, mover ni crear enlaces compartidos en los volúmenes compartidos. El acceso público no se aplica a los volúmenes compartidos. Al cambiar el nombre de un volumen, su carpeta cambia de nombre. Requiere StartOS 0.4.3 o posterior.`,
    de_DE: `copyparty kann jetzt geteilte StartOS-Volumes nutzen. Jedes Volume, auf das Sie ihm Zugriff geben, erscheint als gleichnamiger Ordner auf oberster Ebene von copyparty, nur für das Administratorkonto. Mit Lesezugriff können Sie Dateien durchsuchen und herunterladen, mit Lese- und Schreibzugriff auch hochladen. Löschen, Umbenennen, Verschieben und das Erstellen von Freigabelinks sind auf geteilten Volumes deaktiviert. Der öffentliche Zugriff gilt nicht für geteilte Volumes. Wird ein Volume umbenannt, wird sein Ordner mit umbenannt. Erfordert StartOS 0.4.3 oder neuer.`,
    pl_PL: `copyparty może teraz korzystać z woluminów współdzielonych StartOS. Każdy wolumin, do którego przyznasz mu dostęp, pojawia się jako folder o tej samej nazwie na najwyższym poziomie copyparty, wyłącznie dla konta administratora. Dostęp tylko do odczytu pozwala przeglądać i pobierać pliki, a dostęp z zapisem także je przesyłać. Usuwanie, zmiana nazw, przenoszenie i tworzenie linków udostępniania są wyłączone w woluminach współdzielonych. Dostęp publiczny nie obejmuje woluminów współdzielonych. Zmiana nazwy woluminu zmienia nazwę jego folderu. Wymaga StartOS 0.4.3 lub nowszego.`,
    fr_FR: `copyparty peut désormais utiliser les volumes partagés de StartOS. Chaque volume auquel vous lui donnez accès apparaît comme un dossier du même nom à la racine de copyparty, pour le compte administrateur uniquement. Un accès en lecture seule permet de parcourir et de télécharger ; un accès en lecture et écriture permet aussi d’envoyer des fichiers. La suppression, le renommage, le déplacement et la création de liens de partage sont désactivés dans les volumes partagés. L’accès public ne s’applique pas aux volumes partagés. Renommer un volume renomme son dossier. Nécessite StartOS 0.4.3 ou ultérieur.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
