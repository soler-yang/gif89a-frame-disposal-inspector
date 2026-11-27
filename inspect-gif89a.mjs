#!/usr/bin/env node
import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node inspect-gif89a.mjs <file.gif>");
  process.exit(1);
}
const buf = fs.readFileSync(file);
const header = buf.subarray(0, 6).toString("ascii");
if (header !== "GIF89a" && header !== "GIF87a") {
  throw new Error(`Not a GIF file: ${header}`);
}
const width = buf.readUInt16LE(6);
const height = buf.readUInt16LE(8);
const packed = buf[10];
const hasGCT = (packed & 0x80) !== 0;
const gctSize = hasGCT ? 3 * (1 << ((packed & 0x07) + 1)) : 0;
let pos = 13 + gctSize;
const disposalNames = ["unspecified", "doNotDispose", "restoreToBackground", "restoreToPrevious"];
const frames = [];
let gce = { disposal: 0, delayMs: 0, transparentIndex: null };

function skipSubBlocks(offset) {
  while (offset < buf.length) {
    const len = buf[offset++];
    if (len === 0) break;
    offset += len;
  }
  return offset;
}

while (pos < buf.length) {
  const b = buf[pos++];
  if (b === 0x3b) break;
  if (b === 0x21) {
    const label = buf[pos++];
    if (label === 0xf9 && buf[pos] === 4) {
      const flags = buf[pos + 1];
      gce = {
        disposal: (flags >> 2) & 0x07,
        delayMs: buf.readUInt16LE(pos + 2) * 10,
        transparentIndex: (flags & 0x01) ? buf[pos + 4] : null,
      };
      pos += 6;
    } else {
      pos = skipSubBlocks(pos);
    }
  } else if (b === 0x2c) {
    const left = buf.readUInt16LE(pos);
    const top = buf.readUInt16LE(pos + 2);
    const w = buf.readUInt16LE(pos + 4);
    const h = buf.readUInt16LE(pos + 6);
    const lp = buf[pos + 8];
    pos += 9;
    if (lp & 0x80) pos += 3 * (1 << ((lp & 0x07) + 1));
    pos += 1; // LZW min code size
    pos = skipSubBlocks(pos);
    frames.push({
      index: frames.length,
      rect: { left, top, width: w, height: h },
      delayMs: gce.delayMs,
      disposal: disposalNames[gce.disposal] || String(gce.disposal),
      transparentIndex: gce.transparentIndex,
    });
    gce = { disposal: 0, delayMs: 0, transparentIndex: null };
  } else {
    break;
  }
}

console.log(JSON.stringify({ header, width, height, frameCount: frames.length, frames }, null, 2));
