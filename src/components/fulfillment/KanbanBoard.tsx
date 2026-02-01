
"use client"

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanCard, KanbanTask } from "./KanbanCard";

const initialTasks: KanbanTask[] = [
  { id: "1", title: "Amoxicillin 500mg", patientName: "Sarah Connor", type: "rx", priority: "high", status: "pending", timeElapsed: "12m" },
  { id: "2", title: "CBC & Lipid Panel", patientName: "John Doe", type: "lab", priority: "medium", status: "processing", timeElapsed: "45m" },
  { id: "3", title: "Surgical Kit B", patientName: "OR Room 3", type: "supply", priority: "critical", status: "pending", timeElapsed: "5m" },
  { id: "4", title: "Metformin 1000mg", patientName: "Jane Smith", type: "rx", priority: "low", status: "ready", timeElapsed: "2h" },
  { id: "5", title: "Urinalysis", patientName: "Robert Paulson", type: "lab", priority: "medium", status: "processing", timeElapsed: "1h" },
  { id: "6", title: "IV Tubing Set", patientName: "ER Bed 4", type: "supply", priority: "high", status: "done", timeElapsed: "3h" },
];

export function KanbanBoard() {
  const [tasks, setTasks] = useState<KanbanTask[]>(initialTasks);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columns = [
    { id: "pending", title: "Pending", color: "bg-orange-50/50" },
    { id: "processing", title: "Processing", color: "bg-blue-50/50" },
    { id: "ready", title: "Ready", color: "bg-green-50/50" },
    { id: "done", title: "Completed", color: "bg-slate-50/50" },
  ];

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type !== "Column";
    const isOverTask = over.data.current?.type !== "Column";

    if (!isActiveTask) return;

    // Implemented simplified drag over for column changing
    const activeTask = tasks.find((t) => t.id === activeId);
    const overTask = tasks.find((t) => t.id === overId);
    
    if (!activeTask) return;

    // Moving from one column to another via task overlap
    if (activeTask && overTask && activeTask.status !== overTask.status) {
         setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);
        
        if (tasks[activeIndex].status !== tasks[overIndex].status) {
          tasks[activeIndex].status = tasks[overIndex].status;
          return arrayMove(tasks, activeIndex, overIndex - 1 >= 0 ? overIndex - 1 : overIndex); 
          // Simplification: just update status and let Re-render handle sort
        }
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }
    
    // Moving to an empty column
    const isOverColumn = columns.some(col => col.id === overId);
    if (isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        if (tasks[activeIndex].status !== overId) {
             tasks[activeIndex].status = overId as KanbanTask["status"];
             // Move to end of new list
             return arrayMove(tasks, activeIndex, tasks.length -1); 
        }
        return tasks;
      });
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    const overTask = tasks.find((t) => t.id === overId);

    if (!activeTask) return;
    
    // Check if dropped on a column
    const isOverColumn = columns.some(col => col.id === overId);
    
    if (isOverColumn) {
        setTasks((tasks) => {
             const activeIndex = tasks.findIndex((t) => t.id === activeId);
             if (tasks[activeIndex].status !== overId) {
                 tasks[activeIndex].status = overId as KanbanTask["status"];
             }
             return [...tasks]; 
        });
        return;
    }

    if (activeId !== overId && overTask) {
        setTasks((tasks) => {
            const oldIndex = tasks.findIndex((t) => t.id === activeId);
            const newIndex = tasks.findIndex((t) => t.id === overId);
             if (tasks[oldIndex].status !== tasks[newIndex].status) {
                 tasks[oldIndex].status = tasks[newIndex].status;
             }
            return arrayMove(tasks, oldIndex, newIndex);
        });
    }
  }

  const activeTask = tasks.find(t => t.id === activeId);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-4 gap-4 h-full min-h-[500px]">
        {columns.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            color={col.color}
            tasks={tasks.filter((t) => t.status === col.id)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
