# gif89a-frame-disposal-inspector

Zero-dependency Node.js CLI for inspecting GIF89a binary headers, Graphic Control Extension (GCE) disposal methods, per-frame delays, transparent color indices, and canvas dimensions.

Built as an open-source reference companion to **[Offline GIF Editor](https://offlinegifeditor.com/)** — a zero-upload client-side browser GIF89a & WebCodecs workbench (including [Merge GIFs](https://offlinegifeditor.com/merge-gifs), [WebP to GIF](https://offlinegifeditor.com/webp-to-gif), [GIF to MP4](https://offlinegifeditor.com/gif-to-mp4), and [Blur GIF](https://offlinegifeditor.com/blur-gif)).

## Usage

```bash
node inspect-gif89a.mjs sample.gif
```

## Output

Reports logical screen width/height, global color table size, total frame count, and each frame's delay (ms), disposal method (`0=unspecified`, `1=doNotDispose`, `2=restoreToBackground`, `3=restoreToPrevious`), and transparent color index.

## License

MIT
