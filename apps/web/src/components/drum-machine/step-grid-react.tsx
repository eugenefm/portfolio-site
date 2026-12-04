"use client"

import { createParts } from "@ui-sdk/react/primitive"

import { stepGrid } from "./step-grid"

const {
  Root: StepGrid,
  Row: StepGridRow,
  Header: StepGridHeader,
  Cell: StepGridCell,
  Step: StepGridStep,
} = createParts(stepGrid, {
  root: "div",
  row: "div",
  header: "div",
  cell: "div",
  step: "button",
})

export { StepGrid, StepGridCell, StepGridHeader, StepGridRow, StepGridStep }
