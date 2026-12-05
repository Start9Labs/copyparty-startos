export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting copyparty': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,
  'Shared Volumes': 22,
  'Not available: ${names}': 23,
  'Not shown, because copyparty already has a folder of the same name: ${names}': 24,
  'Shown as ${folders}': 25,
  'Not shown, volume name too long: ${names}': 26,

  // interfaces.ts
  'Web UI': 4,
  'The web interface of copyparty, also serving WebDAV': 5,

  // actions/setAdminPassword.ts
  'Set Admin Password': 6,
  'Generate a new random password for the copyparty admin account. Replaces any existing password.': 7,
  'Admin Password': 8,
  'The Web UI and WebDAV use the same password. Save it now; running this action again replaces it.': 9,
  'Replaces the current admin password. The old password stops working for the Web UI and WebDAV once copyparty restarts.': 17,
  Password: 11,

  // actions/setPublicAccess.ts
  'Public Access': 12,
  'Choose whether visitors can browse and download your files without signing in': 13,
  'Allow Public Downloads': 14,
  'When enabled, anyone who can reach copyparty may browse and download files from its own storage without signing in. This setting does not apply to StartOS shared volumes.': 15,

  // actions/setSharing.ts
  'Share Links': 18,
  'Choose whether you can create share links to individual files and folders': 19,
  'Allow Share Links': 20,
  'When enabled, the admin account can create links to chosen files or folders from the share button in the web interface, each with an optional password and expiry. Anyone with a link can open it without signing in.': 21,

  // init/watchCredentials.ts
  'Set the admin password before signing in to copyparty': 16,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
