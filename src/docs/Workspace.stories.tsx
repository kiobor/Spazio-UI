import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  Drawer,
  Field,
  Input,
  BarChart,
  Pagination,
  Progress,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../components";

const meta: Meta = { title: "Examples/Workspace", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

const rooms = [
  { id: "1", name: "Reading room", area: 24, status: "In review" },
  { id: "2", name: "Kitchen", area: 18, status: "Approved" },
  { id: "3", name: "Studio", area: 31, status: "Draft" },
];

function Workspace() {
  const [settings, setSettings] = useState(false);
  const [page, setPage] = useState(1);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-8">
      <Breadcrumb items={[{ label: "Projects", href: "#projects" }, { label: "Casa Adige" }]} />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Sample data
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight">Casa Adige</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setSettings(true)}>
            Settings
          </Button>
          <Button>Share plan</Button>
        </div>
      </header>
      <Alert variant="warning" title="Two rooms need approval">
        The client review closes on Friday.
      </Alert>
      <h2 className="sr-only">Overview</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room.id}>
            <CardHeader>
              <CardTitle>{room.name}</CardTitle>
              <CardDescription>{room.area} m²</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant="outline">{room.status}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      <Progress aria-label="Project completion" value={62} />
      <Tabs defaultValue="rooms">
        <TabsList aria-label="Views">
          <TabsTrigger value="rooms">Rooms</TabsTrigger>
          <TabsTrigger value="area">Area</TabsTrigger>
        </TabsList>
        <TabsContent value="rooms">
          <DataTable
            caption="Rooms"
            rows={rooms}
            getRowId={(r) => r.id}
            getRowLabel={(r) => r.name}
            columns={[
              { key: "name", header: "Room", value: (r) => r.name, sortable: true },
              { key: "area", header: "m²", value: (r) => r.area, sortable: true },
              { key: "status", header: "Status", value: (r) => r.status },
            ]}
          />
          <div className="mt-4">
            <Pagination page={page} pageCount={4} onPageChange={setPage} />
          </div>
        </TabsContent>
        <TabsContent value="area">
          <BarChart
            title="Area by room"
            summary="The studio is the largest room, with 31 square metres."
            categoryLabel="Room"
            valueLabel="m²"
            data={rooms.map((r) => ({ label: r.name, value: r.area }))}
          />
        </TabsContent>
      </Tabs>
      <Drawer open={settings} onClose={() => setSettings(false)} title="Project settings">
        <div className="flex flex-col gap-4">
          <Field label="Project name" hint="Shown to the client.">
            <Input defaultValue="Casa Adige" />
          </Field>
          <label className="flex items-center justify-between gap-4 text-sm">
            Email updates
            <Switch aria-label="Email updates" defaultChecked />
          </label>
          <Button onClick={() => setSettings(false)}>Save</Button>
        </div>
      </Drawer>
    </main>
  );
}

export const Default: Story = { render: () => <Workspace /> };
