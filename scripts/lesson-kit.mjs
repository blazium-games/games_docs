// Writes static/lesson-kit.zip from static/lesson-kit. Files are stored without
// compression and with a fixed date, so the same files always give the same zip.
//   node scripts/lesson-kit.mjs           write the zip
//   node scripts/lesson-kit.mjs --check   fail if the zip does not match the folder
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {crc32} from 'node:zlib';
import {fileURLToPath} from 'node:url';

const folder = new URL('../static/lesson-kit/', import.meta.url);
const target = new URL('../static/lesson-kit.zip', import.meta.url);

export function lessonKit() {
  const names = readdirSync(folder, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile())
    .map((entry) => relative(fileURLToPath(folder), join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
  const files = [];
  const index = [];
  let offset = 0;
  for (const name of names) {
    const path = Buffer.from(`lesson-kit/${name}`);
    // Git may check text out with CRLF on Windows.
    const data = Buffer.from(readFileSync(new URL(name, folder), 'utf8').replaceAll('\r\n', '\n'));
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0);
    head.writeUInt16LE(0x5d99, 8); // 2026-12-25
    head.writeUInt32LE(crc32(data), 10);
    head.writeUInt32LE(data.length, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt16LE(path.length, 22);
    files.push(Buffer.from('PK\x03\x04'), head, path, data);
    const place = Buffer.alloc(14);
    place.writeUInt32LE(offset, 10);
    index.push(Buffer.from('PK\x01\x02\x14\x00'), head, place, path);
    offset += 30 + path.length + data.length;
  }
  const directory = Buffer.concat(index);
  const end = Buffer.alloc(18);
  end.writeUInt16LE(names.length, 4);
  end.writeUInt16LE(names.length, 6);
  end.writeUInt32LE(directory.length, 8);
  end.writeUInt32LE(offset, 12);
  return Buffer.concat([...files, directory, Buffer.from('PK\x05\x06'), end]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const zip = lessonKit();
  if (!process.argv.includes('--check')) writeFileSync(target, zip);
  else if (!zip.equals(readFileSync(target))) {
    console.error('static/lesson-kit.zip is out of date. Run node scripts/lesson-kit.mjs.');
    process.exitCode = 1;
  }
}
