# Editor

English | [简体中文](./README.zh-CN.md)

Open and edit the text files a note links to, inside SiYuan. The editor uses your SiYuan code font and your chosen syntax colours.

## What it does

SiYuan renders a link to a file in `assets/` as an ordinary hyperlink. Clicking it hands the file to the system default application — a text editor, or nothing at all. This plugin opens it in SiYuan instead, in a custom tab with syntax highlighting, line numbers, search, completion, undo and redo.

Three ways in:

- Click a link to an asset text file, if takeover is on (the default).
- Right-click the link and pick the plugin submenu entry, **Open with Editor**.
- Turn takeover off and use only the menu entry.

Only files in the workspace's `assets/` folder are handled. Links to absolute paths outside the workspace (`file:///...`) are left alone. The `.sy` preview only handles notes inside the workspace.

Tabs, the file switcher and the plugin menu entries show the file's language icon in its Seti colour, taken from VS Code's default file icon theme. Files whose language has no icon there fall back to the plugin's own monochrome icon.

## Syntax colours

**Syntax colours** in the plugin settings decides how the editor paints code.

- **Follow SiYuan** (the default) reuses the code block theme from **Settings - Appearance** — including the base text colour and the background that theme gives a code block — so the editor looks exactly like a code block.
- **VS Code** and **GitHub** are complete schemes shipped with the plugin. Each has a light and a dark version, picked by SiYuan's own appearance mode, and each covers the whole token vocabulary highlight.js emits: keywords, types, class and function names, variables and parameters, properties, tags, meta, escapes, regexps, diff lines and markup headings.

The colours come from the platforms themselves (VS Code Light+ / Dark+, GitHub's PrettyLights). For these two schemes only token colours change: the background stays SiYuan's, so the action bar, gutter, search panel and selection keep the theme's look. Switching schemes recolours editors that are already open.

## Requirements

SiYuan 3.8.3 or later.

## Install

From the marketplace: **Settings - Marketplace - Downloaded - Plugins**, search for Editor.

Manually: unzip `package.zip` into `<workspace>/data/plugins/editor-siyuan/` and enable it.

## Formatting and minification

The **More** menu at the right end of the action bar is split into two groups: **Copy** and **Copy file path** first, then **Format code** and **Minify code**. Copy takes the whole document; Copy file path takes the file's absolute path inside the workspace.

Both format and minify rewrite the whole document, both only touch the undo stack until you save, and `Ctrl+Z` takes either of them back in one step. They are unavailable in preview mode.

A note's code blocks get the same two entries under **More - Plugins**, acting on that one block and again only touching the undo stack. The block's own language decides what is offered: languages this plugin does not implement (Python, Go and so on) get no entries at all, and in a read-only document they are greyed out. The whole thing can be turned off in the settings.

**Settings - Plugins - Editor** has a **Prettier configuration** row with an **Edit configuration** button. It opens an editor window on two files, switchable from the title: `.prettierrc.json` holds the prettier options used by every format, and `.prettierignore` takes gitignore-style patterns for files that must not be formatted. Both live in the plugin's data folder, `data/storage/petal/editor-siyuan/`; the config file is created on first use as `{"tabWidth": 4, "useTabs": false}` (taken from SiYuan's code block tab size), and formatting always reads it, so changing it is the only way to change the result — `parser` and `plugins` stay with the plugin. Ignore patterns are matched against paths relative to the workspace's `data/` folder.

| Language | Format | Minify |
| --- | --- | --- |
| JavaScript | yes | yes |
| JSON / JSONC | yes | yes |
| CSS | yes | yes |
| TypeScript / TSX, SCSS, LESS, HTML / XML / Vue, YAML, Markdown | yes | — |

Formatting uses [prettier](https://prettier.io/). JavaScript minification uses [uglify-js](https://github.com/mishoo/UglifyJS), which also mangles local variable names; CSS minification uses [csso](https://github.com/css/csso) — comments and whitespace only, no rule merging; JSON goes through `JSON.parse` + `JSON.stringify`, so comments and trailing commas in JSONC are dropped. Indentation comes from the config file, which starts at SiYuan's code block tab size.

TypeScript, JSX, SCSS, LESS, HTML, YAML and Markdown have no dependable in-browser minifier, so they are format-only.

## Shortcuts

| Key | Action |
| --- | --- |
| `Ctrl+S` / `Cmd+S` | Save the file in the active editor. Rebindable. |
| `Ctrl+F` / `Cmd+F` | Open the in-file search panel, or close it when it is open |
| `Ctrl+W` / `Cmd+W` | SiYuan's own "close tab"; asks for confirmation when there are unsaved changes |

## Known limitations

These are consequences of the plugin API, not oversights.

- **The close confirmation only covers some paths.** The tab's close button, the close shortcut and double-clicking the tab ask first; the tab context menu's close entry, batch closes and quitting SiYuan cannot be intercepted, and fall back to the stash — the next time the same file is opened you are asked whether to restore it.
- **Files over the size limit are not opened, and the click cannot be handed back to SiYuan.** Interception must happen synchronously, but the size is only known after asking the kernel; an oversized file therefore opens an editor that explains why and points at the link's context menu entry for opening it externally.
- **Assets in encrypted notebooks are refused.** The kernel resolves them to a temporary plaintext copy; writing that copy back would silently discard the change.
- **Large files settle a step late.** If one full highlight pass exceeds 8 ms it switches to re-highlighting once you stop typing, so colours land a moment later; formatting and minification run on the main thread, so a file of a few MB stalls the UI for a few seconds.
- **Scheme colours follow highlight.js tokens, not VSCode's semantic ones.** `if` and `const` share one keyword colour because the engine does not separate control flow from declarations, and JSON keys, HTML attribute names and CSS properties share one property colour. Same palettes, coarser granularity than the real editors.
- **Copy file path falls back to the workspace-relative path.** The kernel hides absolute paths from requests it does not recognise as the app, and a non-administrator role cannot ask for the workspace location; the menu then copies `/data/...` instead of the full path.
- **No detection of outside changes.** If another program edits the file, only reopening the editor shows it.
- **Completion is word-level.** It offers the current language's keywords and words already in the document. There is no syntax tree, so no type-aware, member or cross-file completion.
- **Two browser paths are left to the browser.** `Ctrl+W` closes the browser's own tab, where neither the close confirmation nor the stash can run — all the plugin can do is let `beforeunload` raise the browser's generic prompt; outside HTTPS the context menu's Paste entry is greyed out, while `Ctrl+V` in the document itself still works.
- **Mobile has no tabs and no modifier keys.** The editor is mounted in a full-screen dialog (an expanded bottom sheet on newer hosts) and only the × at the left end of the action bar closes it; the back key and system gestures do not bypass the confirmation, and fall back to the stash on older hosts; takeover always treats a plain tap as the gesture.
- **The floating window has no close button, and a popped-out SiYuan window can only use it.** The shell is SiYuan's native dialog with only the close icon removed, so close it with `Esc` or by clicking outside it (unsaved changes are confirmed first); a window popped out of SiYuan has no tab strip, so it always uses the floating window whatever the **Desktop form** setting says.

## Bazaar Stats Graph

![Bazaar stats graph](https://siyuan-bazaar-stats-graph.sr1.cc.cd/api/chart/wmy2981/editor-siyuan?metrics=downloads,rating,ratings&range=all&area=true&lang=en)

## Development

```
pnpm install
pnpm run dev        # watch build
pnpm run typecheck  # tsc --noEmit
pnpm run build      # vite build, then package.zip at the repo root
pnpm run icon       # re-render assets/icon.png and assets/preview.png
pnpm run preview    # re-shoot assets/preview.png from assets/preview.html alone
```

## License

[MIT](./LICENSE)

The file icons are generated from VS Code's Seti icon theme, which is MIT licensed: VS Code © Microsoft Corporation, Seti UI © 2014 Jesse Weed. See [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).
