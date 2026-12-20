# Zeki

My portfolio: a 3D cartoon of me and a film you scroll through. Next.js, React and TypeScript; the character runs on WebGL2.

```bash
npm install
npm run dev        # work on it at http://localhost:3000
npm run build      # makes the finished website in the folder "out"
```

`out` is plain files, so it runs on any host.

| Where | What |
| --- | --- |
| `content/` | contact details, tools and projects |
| `components/` | one file per screen |
| `engine/` | the film, the character and the falling tools |
| `assets/` | pictures and fonts |

Settings for the build, both optional: `NEXT_PUBLIC_SITE_URL` (the final address, needed for the picture shown when the link is shared) and `NEXT_PUBLIC_BASE_PATH` (only for an address with a folder, such as `/zeki` on GitHub Pages).

Fonts: Unbounded and Golos Text, SIL Open Font License (`assets/fonts`).
