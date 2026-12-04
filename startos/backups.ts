import { sdk } from './sdk'
import { historyDir, sharedVolumeHistoryDir } from './utils'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withOptions()
    .addVolume('data')
    // th and ac are the thumbnail and audio-transcode caches; copyparty regenerates both.
    .addVolume('config', {
      options: {
        delete: true,
        exclude: [historyDir, sharedVolumeHistoryDir].flatMap((dir) => [
          `${dir}/*/th`,
          `${dir}/*/ac`,
        ]),
      },
    }),
)
