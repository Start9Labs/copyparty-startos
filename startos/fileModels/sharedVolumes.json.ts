import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  // Keyed by volume id: the folder its share links in shares.db point at.
  shareFolders: z.record(z.string(), z.string()).catch({}),
})

export const sharedVolumesJson = FileHelper.json(
  { base: sdk.volumes.config, subpath: 'startos/shared-volumes.json' },
  shape,
)
