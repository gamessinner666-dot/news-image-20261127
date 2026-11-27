// Deterministic entrypoint for make.fun news-image-20261127 (Node 22 stdlib only).
// Validates the bundled 1024x1024 PNG image (signature, IHDR, CRC32 chunks, IEND, size <= 1 MiB)
// and writes it to $MAKEFUN_OUTPUT_DIR/entry.png (default /output/entry.png) with mode 0o644.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BYTES = 1048576;
const MAX_DIM = 1024;
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function buildCrcTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrcTable();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function validatePng(bytes: Buffer): { width: number; height: number } {
  if (bytes.length === 0 || bytes.length > MAX_BYTES) {
    throw new Error(`Invalid PNG byte length: ${bytes.length} (must be 1..${MAX_BYTES})`);
  }
  if (bytes.length < 33 || !bytes.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error('Missing or corrupt PNG signature');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let sawIhdr = false;
  let sawIend = false;

  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) {
      throw new Error(`Truncated PNG chunk header at offset ${offset}`);
    }
    const len = bytes.readUInt32BE(offset);
    const typeBuf = bytes.subarray(offset + 4, offset + 8);
    const type = typeBuf.toString('ascii');
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    const crcEnd = dataEnd + 4;

    if (crcEnd > bytes.length) {
      throw new Error(`Truncated PNG chunk ${type} at offset ${offset}`);
    }

    const expectedCrc = bytes.readUInt32BE(dataEnd);
    const actualCrc = crc32(bytes.subarray(offset + 4, dataEnd));
    if (expectedCrc !== actualCrc) {
      throw new Error(`CRC mismatch in chunk ${type}: expected ${expectedCrc}, got ${actualCrc}`);
    }

    if (!sawIhdr) {
      if (type !== 'IHDR' || len !== 13) {
        throw new Error(`First chunk must be 13-byte IHDR, got ${type} (${len})`);
      }
      width = bytes.readUInt32BE(dataStart);
      height = bytes.readUInt32BE(dataStart + 4);
      const bitDepth = bytes[dataStart + 8];
      const colorType = bytes[dataStart + 9];
      if (width < 1 || width > MAX_DIM || height < 1 || height > MAX_DIM) {
        throw new Error(`Dimensions out of bounds: ${width}x${height}`);
      }
      if (![1, 2, 4, 8, 16].includes(bitDepth) || ![0, 2, 3, 4, 6].includes(colorType)) {
        throw new Error(`Unsupported PNG IHDR format: bitDepth=${bitDepth}, colorType=${colorType}`);
      }
      sawIhdr = true;
    }

    if (type === 'IEND') {
      sawIend = true;
      if (crcEnd !== bytes.length) {
        throw new Error(`Trailing bytes after IEND: ${bytes.length - crcEnd}`);
      }
      break;
    }

    offset = crcEnd;
  }

  if (!sawIhdr || !sawIend) {
    throw new Error('Incomplete PNG stream: missing IHDR or IEND');
  }

  return { width, height };
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const srcPath = join(here, 'entry.png');
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  const dstPath = join(outDir, 'entry.png');

  const pngBytes = readFileSync(srcPath);
  validatePng(pngBytes);

  mkdirSync(outDir, { recursive: true });
  writeFileSync(dstPath, pngBytes, { mode: 0o644 });
}

main();
