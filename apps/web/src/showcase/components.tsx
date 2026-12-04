import { Field, FieldLabel } from "@ui-sdk/react/field"
import { PlayIcon, Trash2Icon } from "lucide-react"

import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Slider } from "@workspace/ui/components/slider"
import { Switch } from "@workspace/ui/components/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs"

import { Section } from "./foundations"

const VARIANTS = [
  ["default", "The one action. Orange."],
  ["dark", "A strong second action. Black."],
  ["secondary", "Everything else. Light gray."],
  ["outline", "Quiet, on a plate."],
  ["ghost", "Toolbar and row actions."],
  ["destructive", "Removes something."],
  ["link", "Inline."],
] as const

function Buttons() {
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[34rem] text-left">
          <tbody>
            {VARIANTS.map(([variant, when]) => (
              <tr key={variant} className="border-b last:border-b-0">
                <th scope="row" className="p-3 align-middle">
                  <span className="block type-label">{variant}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {when}
                  </span>
                </th>
                <td className="p-3">
                  <Button variant={variant}>Record</Button>
                </td>
                <td className="p-3">
                  <Button variant={variant}>
                    <PlayIcon data-icon="inline-start" />
                    Play
                  </Button>
                </td>
                <td className="p-3">
                  <Button variant={variant} disabled>
                    Disabled
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="xs">xs</Button>
        <Button size="sm">sm</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" variant="secondary" aria-label="Clear">
          <Trash2Icon />
        </Button>
        <Button size="icon-lg" variant="dark" aria-label="Play">
          <PlayIcon />
        </Button>
      </div>
    </div>
  )
}

function Controls() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <h3 className="type-label">Input and select</h3>
        <Input aria-label="Sample name" defaultValue="Kick 01" />
        <Input
          aria-label="Sample name, disabled"
          placeholder="Disabled"
          disabled
        />
        <Input
          aria-label="Sample name, invalid"
          defaultValue="Kick/01"
          aria-invalid
        />
        <Field className="flex flex-col gap-2">
          <FieldLabel className="type-label text-muted-foreground">
            Instrument
          </FieldLabel>
          <Select
            items={[
              { value: "keys", label: "Keys" },
              { value: "bass", label: "Bass" },
              { value: "bell", label: "Bell" },
            ]}
            defaultValue="keys"
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="keys">Keys</SelectItem>
                <SelectItem value="bass">Bass</SelectItem>
                <SelectItem value="bell">Bell</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <h3 className="type-label">Switch and fader</h3>
        <div className="flex items-center gap-6">
          <Switch aria-label="Metronome" defaultChecked />
          <Switch aria-label="Swing" />
          <Switch aria-label="Locked" disabled />
        </div>
        <Field className="flex flex-col gap-2">
          <FieldLabel className="type-label text-muted-foreground">
            Volume
          </FieldLabel>
          <Slider defaultValue={[60]} />
        </Field>
        <Field className="flex flex-col gap-2">
          <FieldLabel className="type-label text-muted-foreground">
            Range
          </FieldLabel>
          <Slider defaultValue={[20, 70]} />
        </Field>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <h3 className="type-label">Badge</h3>
        <div className="flex flex-wrap gap-2">
          <Badge>Live</Badge>
          <Badge variant="dark">New</Badge>
          <Badge variant="secondary">Draft</Badge>
          <Badge variant="outline">Mono</Badge>
          <Badge variant="destructive">Error</Badge>
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
        <h3 className="type-label">Tabs</h3>
        <Tabs defaultValue="sound">
          <TabsList aria-label="Sections">
            <TabsTrigger value="sound">Sound</TabsTrigger>
            <TabsTrigger value="main">Main</TabsTrigger>
            <TabsTrigger value="fx">FX</TabsTrigger>
          </TabsList>
          <TabsContent value="sound">Pick a sample and trim it.</TabsContent>
          <TabsContent value="main">Arrange the pattern.</TabsContent>
          <TabsContent value="fx">Add a little crunch.</TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function CardExample() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Four on the floor</CardTitle>
        <CardDescription>Kick on every fourth step. 120 BPM.</CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        <Badge>Live</Badge>
        <Badge variant="secondary">32 steps</Badge>
      </CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">Open</Button>
        <Button size="sm" variant="secondary">
          Duplicate
        </Button>
      </CardFooter>
    </Card>
  )
}

function Components() {
  return (
    <Section
      title="Components"
      lede="The standard parts, restyled. Keys are 36px tall with a 4px corner; legends are capitals."
    >
      <Buttons />
      <Controls />
      <CardExample />
    </Section>
  )
}

export { Components }
