# src/pages/DebuggerPage.tsx

Debugger section, route `/debugger` (default; [../App.md](../App.md)). Styles: [DebuggerPage.module.md](DebuggerPage.module.md).

- `export default function DebuggerPage()`: no props. Lays out the page under the navbar: two columns (`left`, `right`) in `body`.
- Data: `sampleView` from [../debugger/sample.md](../debugger/sample.md) (sed is not connected).
- Right column: when `run` is `null`, one [Panel](../debugger/components/Panel.md) with `cs.idle.title` (bold) and `cs.idle.text`, centered. With a run the column is empty.
- Left column: empty.
