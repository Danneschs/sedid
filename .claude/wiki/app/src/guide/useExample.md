# src/guide/useExample.ts

Hook that owns one lesson example's state for the [Player](components/Player.md): it runs the example once through real sed and holds the position and playback. Used by `ExamplePlayer` in [../pages/GuidePage.md](../pages/GuidePage.md).

## Constants
- `STEP_MS = 1200`: time one frame stays on screen while playing, in ms.

## `useExample(example: Example)`

Returns `{ data, failed, frame, playing, first, prev, next, toggle, observe }`.

| Field | Meaning |
|---|---|
| `data: PlayerData \| null` | [frames](frames.md) of the run; `null` while sed runs or when it failed |
| `failed: boolean` | the example could not be shown |
| `frame: number` | index into `data.frames`, starts at 0 |
| `playing: boolean` | playback running |
| `first()` / `prev()` / `next()` | pause playback, go to frame 0 / one back (not below 0) / one forward (not past the last) |
| `toggle()` | pause when playing; otherwise play, from frame 0 when on the last frame |
| `observe(el)` | stable ref callback for the player's root: autoplay once |

- **Run:** on mount, `record(example.command, [{ name: "vstup.txt", text: example.input }])` ([../shared/sed/record.md](../shared/sed/record.md)). `failed` when the result is a `refusal`, `recording` is `null`, the recording has 0 steps, or the promise rejects (sed-wasm did not load). Otherwise `data = frames(recording)`. A result arriving after unmount is ignored (in dev `StrictMode` the run starts twice and the first result is dropped).
- **Playback:** while `playing` and `data` is loaded, a `setTimeout(STEP_MS)` moves to the next frame; reaching the last frame sets `playing` false. Playing set before the data arrives (autoplay) waits for the data.
- **Autoplay:** `observe(el)` attaches an `IntersectionObserver` (threshold 0.5) to `el`; the first intersection sets `playing` and disconnects it, and it never fires again for this hook instance. Nothing is attached when `matchMedia("(prefers-reduced-motion: reduce)")` matches.
- **Cleanup:** the timer is cleared by its effect cleanup (frame change, pause, unmount); `observe(null)` (unmount) disconnects the observer.
- No browser storage; the result lives only in this hook's state.
