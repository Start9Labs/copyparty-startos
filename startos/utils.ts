import { T } from '@start9labs/start-sdk'
import { sdk } from './sdk'

export const uiPort = 3923
export const dataPath = '/w'
export const configPath = '/cfg'

export const adminUsername = 'admin'

export const shareRoot = 'shares'
export const sharesDb = `${configPath}/copyparty/shares.db`

/** Other packages mount the same volume at the same path. */
export const sharedVolumePath = (name: string) => `/mnt/volumes/${name}`

export const sharedVolumesConf = '/etc/startos-shared-volumes.conf'

/**
 * The copyparty folder a shared volume appears as: its name, unless copyparty's
 * config or URLs cannot carry the name, which then gains the volume id.
 * Distinct volumes never share a folder.
 */
export function sharedVolumeFolder({ id, name }: T.GrantedSharedVolume) {
  const clean = name
    .replace(/[\x00-\x1f\x7f$\\]/g, '_')
    .replace(/ {2}#/g, '  _')
    .trim()
  const verbatim = clean === name && !name.startsWith('.') && name !== shareRoot
  return verbatim ? name : `${clean.replace(/^\./, '_') || 'volume'}-${id}`
}

/** Where share links point while their volume is not served. */
export const parkedFolder = (id: string) => `.startos-unmounted/${id}`

export const randomPassword = {
  charset: 'a-z,A-Z,1-9',
  len: 22,
}

export const mounts = sdk.Mounts.of()
  .mountVolume({
    volumeId: 'data',
    subpath: null,
    mountpoint: dataPath,
    readonly: false,
  })
  .mountVolume({
    volumeId: 'config',
    subpath: null,
    mountpoint: configPath,
    readonly: false,
  })
  .mountAssets({ subpath: null, mountpoint: '/assets' })
