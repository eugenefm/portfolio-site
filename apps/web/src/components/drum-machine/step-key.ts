const stepKey = (row: number, col: number) => `${row}:${col}`

const rowOf = (key: string) => Number(key.split(":")[0])

export { rowOf, stepKey }
