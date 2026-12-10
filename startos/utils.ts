import { T } from '@start9labs/start-sdk'
import { Buffer } from 'node:buffer'
import { sdk } from './sdk'

export const uiPort = 3923
export const dataPath = '/w'
export const configPath = '/cfg'
export const historyDir = 'hists'
export const sharedVolumeHistoryDir = `${historyDir}/shared-volumes`
export const sharedVolumeHistoryPath = (id: string) =>
  `${configPath}/${sharedVolumeHistoryDir}/${id}`

export const adminUsername = 'admin'

export const shareRoot = 'shares'

/** The canonical mountpoint, or null if the name exceeds Linux's filename limit. */
export const sharedVolumePath = (name: string) =>
  Buffer.byteLength(name, 'utf8') <= 255 ? `/mnt/volumes/${name}` : null

export const sharedVolumesConf = '/etc/startos-shared-volumes.conf'
export const sharedVolumeLinks = '/run/copyparty-shared-volumes'
export const sharedVolumeLink = (id: string) => `${sharedVolumeLinks}/${id}`

/** Assigns distinct folders without taking another grant's verbatim name. */
export function sharedVolumeFolders(grants: T.GrantedSharedVolume[]) {
  const names = grants.map((grant) => {
    const { name } = grant
    const clean = name
      .replace(/[\x00-\x1f\x7f$\\]/g, '_')
      .replace(/ {2}#/g, '  _')
      .trim()
    const verbatim =
      clean === name && !name.startsWith('.') && name !== shareRoot
    return { grant, clean, verbatim }
  })
  const assigned = new Set(
    names.filter(({ verbatim }) => verbatim).map(({ grant }) => grant.name),
  )

  return names.map(({ grant, clean, verbatim }) => {
    if (verbatim) return { ...grant, folder: grant.name }

    const base = `${clean.replace(/^\./, '_') || 'volume'}-${grant.id}`
    let folder = base
    for (let n = 2; assigned.has(folder); n++) folder = `${base} (${n})`
    assigned.add(folder)
    return { ...grant, folder }
  })
}

export const randomPassword = {
  charset: 'a-z,A-Z,1-9',
  len: 22,
}

export const mounts = sdk.Mounts.of()
  .mountVolume({
    volume: sdk.volumes.data,
    subpath: null,
    mountpoint: dataPath,
    readonly: false,
  })
  .mountVolume({
    volume: sdk.volumes.config,
    subpath: null,
    mountpoint: configPath,
    readonly: false,
  })
  .mountAssets({ subpath: null, mountpoint: '/assets' })
