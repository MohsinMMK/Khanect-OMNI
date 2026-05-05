import { useState, useCallback } from "react";
import { Button, Badge, cn } from "@khanect/ui";
import { Plus, CheckCircle, Circle, ArrowRight } from "@/components/icons/phosphor";
import { TaskCard } from "./TaskCard";
import type { TaskItem, Priority } from "./TaskCard";
import { addDays, subDays } from "date-fns";

type ColumnId = "todo" | "inprogress" | "done";

interface ColumnConfig {
  id: ColumnId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const COLUMNS: ColumnConfig[] = [
  { id: "todo", label: "To Do", icon: Circle },
  { id: "inprogress", label: "In Progress", icon: ArrowRight },
  { id: "done", label: "Done", icon: CheckCircle },
];

interface BoardTask extends TaskItem {
  column: ColumnId;
}

const INITIAL_TASKS: BoardTask[] = [
  {
    id: "t1",
    title: "Review patient discharge summary",
    assignee: { name: "Dr. Sarah Chen", initials: "SC" },
    priority: "high",
    dueDate: new Date(),
    description: "Review the discharge summary for patient #4821 and approve medications.",
    column: "todo",
  },
  {
    id: "t2",
    title: "Update medication inventory",
    assignee: { name: "Nurse John Doe", initials: "JD" },
    priority: "medium",
    dueDate: addDays(new Date(), 1),
    description: "Restock ICU medication cabinet and update inventory ledger.",
    column: "todo",
  },
  {
    id: "t3",
    title: "Schedule staff training session",
    assignee: { name: "Admin Jane Smith", initials: "JS" },
    priority: "low",
    dueDate: addDays(new Date(), 3),
    description: "Organize quarterly training for new EMR system features.",
    column: "todo",
  },
  {
    id: "t4",
    title: "Verify insurance claims batch #2048",
    assignee: { name: "Billing Team", initials: "BT" },
    priority: "high",
    dueDate: new Date(),
    description: "Cross-check submitted claims against patient records for accuracy.",
    column: "todo",
  },
  {
    id: "t5",
    title: "Implement new vitals monitoring protocol",
    assignee: { name: "Dr. Sarah Chen", initials: "SC" },
    priority: "high",
    dueDate: addDays(new Date(), 1),
    description: "Roll out updated vitals checklist for post-op patients.",
    column: "inprogress",
  },
  {
    id: "t6",
    title: "Clean and restock ICU supplies",
    assignee: { name: "Nurse John Doe", initials: "JD" },
    priority: "medium",
    dueDate: new Date(),
    description: "Deep clean ICU bays and restock PPE and disposables.",
    column: "inprogress",
  },
  {
    id: "t7",
    title: "Prepare monthly compliance report",
    assignee: { name: "Admin Jane Smith", initials: "JS" },
    priority: "medium",
    dueDate: addDays(new Date(), 2),
    description: "Compile compliance metrics for March review with the board.",
    column: "inprogress",
  },
  {
    id: "t8",
    title: "Onboard new radiology technician",
    assignee: { name: "HR Team", initials: "HR" },
    priority: "low",
    dueDate: subDays(new Date(), 1),
    description: "Complete orientation and system access setup for new hire.",
    column: "done",
  },
  {
    id: "t9",
    title: "Fix OR scheduling conflict",
    assignee: { name: "Dr. Sarah Chen", initials: "SC" },
    priority: "high",
    dueDate: subDays(new Date(), 1),
    description: "Resolved double-booking in OR 3 for Tuesday morning.",
    column: "done",
  },
  {
    id: "t10",
    title: "Update patient portal privacy policy",
    assignee: { name: "Legal Team", initials: "LT" },
    priority: "low",
    dueDate: subDays(new Date(), 4),
    description: "Published updated privacy policy reflecting new data regulations.",
    column: "done",
  },
];

const ADD_TASK_TITLES = [
  "Follow up on lab results",
  "Update patient records",
  "Review staffing roster",
  "Check equipment maintenance logs",
];

const ADD_TASK_ASSIGNEES = [
  { name: "Dr. Sarah Chen", initials: "SC" },
  { name: "Nurse John Doe", initials: "JD" },
  { name: "Admin Jane Smith", initials: "JS" },
  { name: "Billing Team", initials: "BT" },
];

export function TaskBoard() {
  const [tasks, setTasks] = useState<BoardTask[]>(INITIAL_TASKS);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const handleDragStart = useCallback(
    (taskId: string) => (e: React.DragEvent) => {
      setDraggedTaskId(taskId);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", taskId);
    },
    []
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const handleDrop = useCallback(
    (columnId: ColumnId) => (e: React.DragEvent) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData("text/plain") || draggedTaskId;
      if (!taskId) return;

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, column: columnId } : t))
      );
      setDraggedTaskId(null);
    },
    [draggedTaskId]
  );

  const handleAddTask = useCallback((columnId: ColumnId) => {
    const randomTitle =
      ADD_TASK_TITLES[Math.floor(Math.random() * ADD_TASK_TITLES.length)];
    const randomAssignee =
      ADD_TASK_ASSIGNEES[Math.floor(Math.random() * ADD_TASK_ASSIGNEES.length)];
    const priorities: Priority[] = ["low", "medium", "high"];
    const randomPriority = priorities[Math.floor(Math.random() * priorities.length)];

    const newTask: BoardTask = {
      id: `t${Date.now()}`,
      title: randomTitle,
      assignee: randomAssignee,
      priority: randomPriority,
      dueDate: addDays(new Date(), Math.floor(Math.random() * 3)),
      description: "New task created from the task board.",
      column: columnId,
    };

    setTasks((prev) => [...prev, newTask]);
  }, []);

  return (
    <div className="flex h-full flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Task Board</h1>
        <p className="mt-1 text-muted-foreground">
          Manage and track tasks across your team
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
        {COLUMNS.map((column) => {
          const columnTasks = tasks.filter((t) => t.column === column.id);
          const Icon = column.icon;

          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={handleDrop(column.id)}
              className={cn(
                "flex flex-col rounded-xl border border-border bg-muted/30 transition-colors",
                draggedTaskId && "ring-1 ring-primary/20"
              )}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold text-foreground">
                    {column.label}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="border-0 bg-muted text-xs font-medium text-muted-foreground"
                  >
                    {columnTasks.length}
                  </Badge>
                </div>
              </div>

              {/* Tasks */}
              <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3 pb-3">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    {...task}
                    onDragStart={handleDragStart(task.id)}
                  />
                ))}
              </div>

              {/* Add task button */}
              <div className="px-3 pb-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
                  onClick={() => handleAddTask(column.id)}
                >
                  <Plus className="size-4" />
                  Add Task
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
