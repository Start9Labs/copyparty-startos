import { mkdir, readdir, symlink } from 'node:fs/promises'
import {
  copypartyConf,
  sharedVolumesConfText,
} from './fileModels/copyparty.conf'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  mounts,
  sharedVolumeFolders,
  sharedVolumeHistoryPath,
  sharedVolumeLink,
  sharedVolumeLinks,
  sharedVolumePath,
  sharedVolumesConf,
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
  const folders = sharedVolumeFolders(grants)
  const dataEntries = new Set(
    folders.length ? await readdir(sdk.volumes.data.path) : [],
  )
  const mounted: ((typeof folders)[number] & { mountpoint: string })[] = []
  const offline: string[] = []
  const namesTooLong: string[] = []
  const shadowing: string[] = []
  for (const volume of folders) {
    const mountpoint = sharedVolumePath(volume.name)
    if (mountpoint === null) {
      namesTooLong.push(volume.name)
      continue
    }
    if (dataEntries.has(volume.folder)) {
      shadowing.push(volume.name)
      continue
    }
    const outcome = await subcontainer.tryMountSharedVolume({
      id: volume.id,
      mountpoint,
      readonly: volume.readonly,
    })
    if (outcome.kind === 'unavailable') offline.push(volume.name)
    else mounted.push({ ...volume, mountpoint })
  }

  if (mounted.length) {
    await mkdir(await subcontainer.subpath(sharedVolumeLinks), {
      recursive: true,
    })
    for (const { id, mountpoint } of mounted) {
      await symlink(
        mountpoint,
        await subcontainer.subpath(sharedVolumeLink(id)),
      )
    }
  }

  let served: typeof mounted = []
  let hiddenByShares: string[] = []

  return sdk.Daemons.of(effects)
    .addOneshot('shared-volume-state', {
      subcontainer,
      exec: {
        fn: async (subcontainer, abort) => {
          const { stdout } = await subcontainer.execFail(
            ['python3', '/assets/sync-volume-state.py'],
            {
              input: JSON.stringify(
                Object.fromEntries(
                  mounted.map(({ id, folder }) => [
                    id,
                    { folder, history: sharedVolumeHistoryPath(id) },
                  ]),
                ),
              ),
              timeout: null,
              abort,
            },
          )
          const selected = new Set<string>(JSON.parse(stdout.toString()))
          served = mounted.filter(({ id }) => selected.has(id))
          hiddenByShares = mounted
            .filter(({ id }) => !selected.has(id))
            .map(({ name }) => name)
          if (mounted.length) {
            await subcontainer.writeFile(
              sharedVolumesConf,
              sharedVolumesConfText(served),
            )
          }
          return null
        },
      },
      requires: [],
    })
    .addDaemon('primary', {
      subcontainer,
      exec: {
        command: mounted.length
          ? sdk.useEntrypoint(['-c', sharedVolumesConf])
          : sdk.useEntrypoint(),
        env: { PYTHONUNBUFFERED: '1' },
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
      requires: ['shared-volume-state'],
    })
    .addHealthCheck('shared-volumes', () =>
      grants.length
        ? {
            ready: {
              display: i18n('Shared Volumes'),
              gracePeriod: 0,
              // Reports the startup selection, not ongoing reachability.
              trigger: sdk.trigger.onceTrigger,
              fn: () =>
                sharedVolumesHealth(served, offline, namesTooLong, [
                  ...shadowing,
                  ...hiddenByShares,
                ]),
            },
            requires: ['primary'],
          }
        : null,
    )
})

function sharedVolumesHealth(
  served: { folder: string }[],
  offline: string[],
  namesTooLong: string[],
  shadowing: string[],
) {
  const problems = [
    offline.length &&
      i18n('Not available: ${names}', { names: offline.join(', ') }),
    namesTooLong.length &&
      i18n('Not shown, volume name too long: ${names}', {
        names: namesTooLong.join(', '),
      }),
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
