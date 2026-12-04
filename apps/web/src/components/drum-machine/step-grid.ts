import {
  byCell,
  createChange,
  createGridFocus,
  definePrimitive,
  selects,
  type ChangeDetails,
  type GridCell,
} from "@ui-sdk/core"

import { stepKey } from "./step-key"

type StepGridOptions = {
  rows?: string[]
  // Rows (by name) that are not on screen. The keyboard skips them.
  hiddenRows?: string[]
  // Drawn with the steps running down instead of across, one column for each
  // row. The arrow keys turn with it, so down is the next step.
  vertical?: boolean
  cols?: number
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (
    value: string[],
    details: ChangeDetails<"item-press" | "imperative">
  ) => void
  playhead?: number
}

type StepGridState = {
  value: string[]
  active: GridCell | null
  playhead: number | null
}

const TURNED: Record<string, string> = {
  ArrowUp: "ArrowLeft",
  ArrowDown: "ArrowRight",
  ArrowLeft: "ArrowUp",
  ArrowRight: "ArrowDown",
}

// What the grid reads from a key press, with the arrows turned a quarter.
function turned(event: KeyboardEvent) {
  return {
    key: TURNED[event.key] ?? event.key,
    defaultPrevented: event.defaultPrevented,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
    target: event.target,
    preventDefault: () => event.preventDefault(),
  } as KeyboardEvent
}

const stepGrid = definePrimitive({
  name: "step-grid",
  options: {
    rows: "list",
    hiddenRows: "list",
    vertical: "boolean",
    cols: "number",
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    playhead: "number",
  },
  controlled: ["value"],
  state: (options: StepGridOptions): StepGridState => ({
    value: options.value ?? options.defaultValue ?? [],
    active: null,
    playhead: options.playhead ?? null,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    playhead: options.playhead ?? null,
  }),
  api: (context) => {
    const change = createChange(context)
    const grid = createGridFocus<StepGridState>(context, {
      key: "active",
      rows: () => context.options().rows?.length ?? 0,
      cols: () => context.options().cols ?? 0,
      disabled: (cell) => {
        const { rows = [], hiddenRows = [] } = context.options()
        return hiddenRows.includes(rows[cell.row])
      },
    })

    return {
      grid,
      // A key pressed on a step, moved the way the grid is drawn.
      key(event: KeyboardEvent) {
        return grid.keydown(context.options().vertical ? turned(event) : event)
      },
      toggle(row: number, col: number, event?: Event) {
        const key = stepKey(row, col)
        const { value } = context.store.get()
        return change(
          "value",
          value.includes(key)
            ? value.filter((item) => item !== key)
            : [...value, key],
          { reason: "item-press", event }
        )
      },
      setStep(name: string, step: number, on: boolean = true) {
        const { rows = [], cols = 0 } = context.options()
        const row = rows.findIndex(
          (label) => label.toLowerCase() === String(name).toLowerCase()
        )
        if (row < 0) {
          throw new Error(`No row "${name}". Rows: ${rows.join(", ")}.`)
        }
        if (!Number.isInteger(step) || step < 1 || step > cols) {
          throw new Error(
            `No step ${step}. Steps run from 1 to ${cols}, left to right.`
          )
        }
        const key = stepKey(row, step - 1)
        const { value } = context.store.get()
        if (value.includes(key) === on) {
          return true
        }
        return change(
          "value",
          on ? [...value, key] : value.filter((item) => item !== key),
          { reason: "imperative" }
        )
      },
      clear() {
        return change("value", [], { reason: "imperative" })
      },
    }
  },
  slots: (slot) => ({
    root: slot({
      role: "grid",
      keys: { none: "The steps handle them." },
    }),
    row: slot({
      role: "row",
    }),
    header: slot({
      role: "rowheader",
    }),
    cell: slot({
      role: "gridcell",
      focus: { none: "The step inside it takes focus." },
    }),
    step: slot<{ id: string; row: number; col: number }>({
      role: "button",
      focus: "tab-stop",
      props: { id: "string", row: "number", col: "number" },
      selects: selects({
        active: byCell,
        value: ({ key }) => [key],
        playhead: ({ props }) => [props.col],
      }),
      attrs: (state, { key, props, api }) => ({
        type: "button",
        tabindex: api.grid.tabIndex(state, props),
        "aria-pressed": String(state.value.includes(key)),
        "data-pressed": state.value.includes(key) ? "" : undefined,
        "data-playing": state.playhead === props.col ? "" : undefined,
        "data-active": api.grid.isActive(state, props) ? "" : undefined,
      }),
      press: ({ api, props }, event) => api.toggle(props.row, props.col, event),
      on: {
        keydown: (event, { api }) => {
          api.key(event)
        },
        pointerdown: (event, { api, props }) => {
          api.grid.focus(props, { reason: "item-press", event })
        },
      },
      bind: (el, { api, props }) => api.grid.bind(el, props),
    }),
  }),
  agent: { actions: ["setStep", "clear"] },
})

export { stepGrid, type StepGridOptions }
