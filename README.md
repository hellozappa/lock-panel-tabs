# Lock Panel Tabs

Lock Panel Tabs protects the left and right sidebars in Obsidian. When a sidebar
tab has focus, **Close current tab** moves focus to the most recently active tab
in the main editor and runs Obsidian's normal close action there. If there is no
editor tab, the command does nothing.

This works with the default shortcut (Command+W on macOS, Ctrl+W on Windows and
Linux), a custom shortcut, or the command palette. A pinned editor tab follows
Obsidian's normal behavior and unpins on the first press.

To close a sidebar tab intentionally, right-click its tab and choose **Close**.

## Install locally

Run `npm run install:vault -- --vault /path/to/vault` and enable
**Lock Panel Tabs** under **Settings → Community plugins**.

`npm test` checks the close command and plugin unload behavior.
`npm run build` checks the syntax of the dependency-free `main.js` runtime.
