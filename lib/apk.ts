/**
 * Small, non-extracting APK/ZIP inspector used by the release CLI.
 *
 * Android package signing and manifest metadata are verified with apksigner and
 * aapt. This module only checks the central directory and discovers native ABIs;
 * it never inflates entries, so a malformed ZIP cannot turn into a zip bomb.
 */

export const ANDROID_ABIS = ["arm64-v8a", "armeabi-v7a", "x86", "x86_64"] as const;

const EOCD = 0x06054b50;
const CENTRAL_HEADER = 0x02014b50;
const decoder = new TextDecoder();

function fail(message: string): never {
  throw new Error(`Invalid APK: ${message}`);
}

/** Read entry names directly from the ZIP central directory. */
export function zipEntryNames(bytes: Uint8Array): string[] {
  if (bytes.byteLength < 22) fail("file is too small to be a ZIP archive");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const firstPossibleEocd = Math.max(0, bytes.byteLength - 22 - 65_535);
  let eocd = -1;
  for (let offset = bytes.byteLength - 22; offset >= firstPossibleEocd; offset--) {
    if (view.getUint32(offset, true) === EOCD) {
      eocd = offset;
      break;
    }
  }
  if (eocd < 0) fail("ZIP end-of-central-directory record is missing");

  const count = view.getUint16(eocd + 10, true);
  const directorySize = view.getUint32(eocd + 12, true);
  const directoryOffset = view.getUint32(eocd + 16, true);
  if (count === 0xffff || directoryOffset === 0xffffffff || directorySize === 0xffffffff) {
    fail("ZIP64 APKs are not supported by the publishing tool");
  }
  if (count > 10_000) fail("too many ZIP entries");
  if (directoryOffset + directorySize > eocd) fail("central directory is outside the file");

  const names: string[] = [];
  const seen = new Set<string>();
  let offset = directoryOffset;
  for (let index = 0; index < count; index++) {
    if (offset + 46 > bytes.byteLength || view.getUint32(offset, true) !== CENTRAL_HEADER) {
      fail(`central directory entry ${index + 1} is malformed`);
    }
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const end = offset + 46 + nameLength + extraLength + commentLength;
    if (end > bytes.byteLength || nameLength === 0) fail("central directory entry is truncated");

    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
    const segments = name.split("/");
    if (
      name.includes("\0") ||
      name.includes("\\") ||
      name.startsWith("/") ||
      segments.some((segment) => segment === "..")
    ) {
      fail(`unsafe entry path '${name}'`);
    }
    if (seen.has(name)) fail(`duplicate entry '${name}'`);
    seen.add(name);
    names.push(name);
    offset = end;
  }
  return names;
}

/** Validate the container and return native ABIs in stable Android order. */
export function inspectApkContainer(bytes: Uint8Array): { abis: string[]; entryCount: number } {
  const names = zipEntryNames(bytes);
  if (!names.includes("AndroidManifest.xml")) fail("AndroidManifest.xml is missing");
  if (!names.some((name) => /^classes\d*\.dex$/.test(name))) fail("a DEX bytecode file is missing");

  const found = new Set<string>();
  for (const name of names) {
    const match = /^lib\/([^/]+)\/[^/]+\.so$/.exec(name);
    if (!match) continue;
    if (!(ANDROID_ABIS as readonly string[]).includes(match[1])) {
      fail(`unsupported native ABI '${match[1]}'`);
    }
    found.add(match[1]);
  }
  return {
    abis: ANDROID_ABIS.filter((abi) => found.has(abi)),
    entryCount: names.length,
  };
}
