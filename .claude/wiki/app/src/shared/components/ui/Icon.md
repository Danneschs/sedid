# src/shared/components/ui/Icon.tsx

Inline SVG icon set: 24×24 viewBox, 2 px round stroke, color from `currentColor`. No CSS module.

- `paths` (private): JSX fragments per icon name.
- `type IconName` = `close | link | info | help | restart | stepBack | step | chevron | skipCycle | toBreakpoint | play | pause | plus | open | copy | check | sun | moon`:
  - close = ×, link = chain links, info = "i" in a circle, help = "?" in a circle (the app tour in [Grid](../../../Grid.md));
  - debugger controls: restart = bar + left triangle, stepBack = `<`, step = `>`, chevron = `>` (same path; the collapse toggle of [Panel](Panel.md) rotates it), skipCycle = `>>`, toBreakpoint = arrow to a small circle, play = triangle, pause = two bars, plus = +;
  - open = arrow up out of a tray (open files from the computer);
  - copy = two overlapping rounded squares, check = tick (the two states of [CopyButton](CopyButton.md));
  - sun = circle with 8 rays, moon = crescent, outer circle r 8.5 cut by a circle r 7 toward the top right (the navbar color scheme switch in [Grid](../../../Grid.md)).
- `Icon({ name, size = 20 })` → `<svg width/height=size fill="none" stroke="currentColor" aria-hidden="true">`.

Used by [IconButton.md](IconButton.md), [Button.md](Button.md) (`icon`, `iconEnd`), the debugger's [ControlBar](../../../debugger/components/ControlBar.md) and [FileTabs](../../../debugger/components/FileTabs.md) (`plus` of "+ Soubor", `open` of "Otevřít", `close` of a tab's ×, all through the buttons), [CopyButton](CopyButton.md) (`copy`, `check`), [Grid](../../../Grid.md) (`sun`, `moon` through IconButton), and the guide's [Player](../../../guide/components/Player.md) (chevron of "Vyzkoušet v debuggeru").
