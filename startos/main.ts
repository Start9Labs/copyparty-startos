import { lstat } from 'node:fs/promises'
import { T } from '@start9labs/start-sdk'
import {
  copypartyConf,
  sharedVolumesConfText,
} from './fileModels/copyparty.conf'
import { sharedVolumesJson } from './fileModels/sharedVolumes.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  mounts,
  parkedFolder,
  sharedVolumeFolder,
  sharedVolumePath,
  sharedVolumesConf,
  sharesDb,
  uiPort,
} from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting copyparty'))

  // Both actions write this file while the service is running; re-running main
  // on a change is what restarts copyparty so they take effect.
  await copypartyConf.read().const(effects)

  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'copyparty' },
    mounts,
    'copyparty-sub',
  )

  // Granting, revoking, renaming or changing a volume re-runs main.
  const grants = await sdk.getSharedVolumes(effects).const()
  const served: (T.GrantedSharedVolume & { folder: string })[] = []
  const offline: string[] = []
  const shadowing: string[] = []
  for (const grant of grants) {
    const folder = sharedVolumeFolder(grant)
    // A volume at an existing folder of copyparty's own storage would hide it.
    if (await exists(sdk.volumes.data.subpath(folder))) {
      shadowing.push(grant.name)
      continue
    }
    const outcome = await subcontainer.tryMountSharedVolume({
      id: grant.id,
      mountpoint: sharedVolumePath(grant.name),
      readonly: grant.readonly,
    })
    if (outcome.kind === 'unavailable') offline.push(grant.name)
    else served.push({ ...grant, folder })
  }

  const env = (i: number) => `STARTOS_SHARED_VOLUME_${i}`
  if (served.length) {
    await subcontainer.writeFile(
      sharedVolumesConf,
      sharedVolumesConfText(served.map((v, i) => ({ ...v, env: env(i) }))),
    )
  }

  const known =
    (await sharedVolumesJson.read((s) => s.shareFolders).once()) ?? {}
  const shareFolders = Object.fromEntries(
    [...new Set([...Object.keys(known), ...grants.map((g) => g.id)])].map(
      (id) => [id, served.find((v) => v.id === id)?.folder ?? parkedFolder(id)],
    ),
  )

  return sdk.Daemons.of(effects)
    .addOneshot('share-links', {
      subcontainer,
      exec: {
        fn: async (subcontainer) => {
          await subcontainer.execFail(
            [
              'python3',
              '/assets/move-share-links.py',
              JSON.stringify({
                db: sharesDb,
                moves: Object.fromEntries(
                  Object.entries(known).map(([id, old]) => [
                    old,
                    shareFolders[id],
                  ]),
                ),
                served: served.map((v) => v.folder),
              }),
            ],
            { timeout: null },
          )
          await sharedVolumesJson.merge(effects, { shareFolders })
          return null
        },
      },
      requires: [],
    })
    .addDaemon('primary', {
      subcontainer,
      exec: {
        command: served.length
          ? sdk.useEntrypoint(['-c', sharedVolumesConf])
          : sdk.useEntrypoint(),
        env: {
          PYTHONUNBUFFERED: '1',
          ...Object.fromEntries(
            served.map((v, i) => [env(i), sharedVolumePath(v.name)]),
          ),
        },
      },
      ready: {
        display: i18n('Web Interface'),
        // The status code is the signal: copyparty answers / at 200 signed in or
        // not, but 500 once its no-config failsafe trips, so a status-blind check
        // reads a service refusing every request as serving.
        fn: async () => {
          const ok = await fetch(`http://localhost:${uiPort}/`, {
            signal: AbortSignal.timeout(5_000),
          })
            .then((res) => res.ok)
            .catch(() => false)

          return ok
            ? {
                result: 'success' as const,
                message: i18n('The web interface is ready'),
              }
            : {
                result: 'failure' as const,
                message: i18n('The web interface is not ready'),
              }
        },
      },
      requires: ['share-links'],
    })
    .addHealthCheck('shared-volumes', () =>
      grants.length
        ? {
            ready: {
              display: i18n('Shared Volumes'),
              gracePeriod: 0,
              // Settled when the volumes were mounted.
              trigger: async function* () {
                yield
              },
              fn: () => sharedVolumesHealth(served, offline, shadowing),
            },
            requires: [],
          }
        : null,
    )
})

function sharedVolumesHealth(
  served: { folder: string }[],
  offline: string[],
  shadowing: string[],
) {
  const problems = [
    offline.length &&
      i18n('Not available: ${names}', { names: offline.join(', ') }),
    shadowing.length &&
      i18n(
        'Not shown, because copyparty already has a folder of the same name: ${names}',
        { names: shadowing.join(', ') },
      ),
  ].filter((p): p is string => !!p)
  const shown = served.length
    ? i18n('Shown as ${folders}', {
        folders: served.map((v) => `/${v.folder}`).join(', '),
      })
    : null
  return problems.length
    ? {
        result: 'failure' as const,
        message: [...problems, shown].filter(Boolean).join('. '),
      }
    : { result: 'success' as const, message: shown ?? '' }
}

async function exists(path: string) {
  return lstat(path).then(
    () => true,
    () => false,
  )
}
