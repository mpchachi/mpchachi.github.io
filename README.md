# Mateo 98

My personal website, as a Windows 98 desktop you can click around: **[mpchachi.github.io](https://mpchachi.github.io/)**

It has my projects, what I've won, photos and press. Hand-written HTML, CSS and JavaScript, with no frameworks, no build step and no tracking.

## Things to try

- **Drag** the icons and windows, or right-click an icon.
- **Defrag**: make a mess of the desktop, then sort it again.
- **mirror.exe**: see yourself in green ASCII through your webcam. The video never leaves your computer.
- **source.exe**: read the page's own code in Notepad, or edit its jokes in hex.
- **Recycle Bin**: run the glove that became [FixedGap](https://fixedgap.com).
- **Shut Down**: restart in MS-DOS mode.

## How it works

Windows open with plain links: `#projects` shows the window with that id, using the CSS `:target` selector. Everything is in [`index.html`](index.html), and each program is one small file in [`js/`](js).

The desktop icons hold their own data. Defrag and Network Neighborhood read it from there, so adding a logo to the desktop updates both.

## Run it

```bash
git clone https://github.com/mpchachi/mpchachi.github.io.git
cd mpchachi.github.io
python3 -m http.server
```

Then open http://localhost:8000.
