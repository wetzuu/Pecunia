import { isTauri } from '@tauri-apps/api/core';
import { documentDir, join } from '@tauri-apps/api/path';
import { exists, mkdir, writeTextFile } from '@tauri-apps/plugin-fs';
import { revealItemInDir } from '@tauri-apps/plugin-opener';

export const isDesktopApp = isTauri;

/** Writes the export into Documents/Pecunia and returns the full saved path. */
export async function saveExportToDocuments(filename: string, contents: string): Promise<string> {
  const folder = await join(await documentDir(), 'Pecunia');
  if (!(await exists(folder))) {
    await mkdir(folder, { recursive: true });
  }
  const path = await join(folder, filename);
  await writeTextFile(path, contents);
  return path;
}

export function locateFile(path: string) {
  return revealItemInDir(path);
}
