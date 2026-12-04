import type { Meta, StoryObj } from "@storybook/react-vite";
import { DataTable } from "./DataTable";

const meta: Meta = {
  title: "Components/DataTable",
};

export default meta;

const rows = [
  { id: "1", project: "Nosh", tests: 12 },
  { id: "2", project: "Skylark", tests: 18 },
  { id: "3", project: "Spazio UI", tests: 30 },
];

export const Default: StoryObj = {
  render: () => (
    <DataTable
      caption="Sample projects"
      rows={rows}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.project}
      columns={[
        { key: "project", header: "Project", value: (r) => r.project, sortable: true },
        { key: "tests", header: "Tests", value: (r) => r.tests, sortable: true },
      ]}
    />
  ),
};
