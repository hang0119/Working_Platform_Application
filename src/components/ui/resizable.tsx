"use client";

import * as React from "react";
import { GripVerticalIcon } from "lucide-react";
import * as ResizablePrimitive from "react-resizable-panels";
import { cn } from "@/lib/utils";

function ResizablePanelGroup({
  className,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.PanelGroup>) {
  return (
    <ResizablePrimitive.PanelGroup
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full data-[panel-group-direction=vertical]:flex-col",
        className
      )}
      {...props}
    />
  );
}

function ResizablePanel({
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.Panel>) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />;
}

function ResizableHandle({
  withHandle = true,
  className,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive.PanelResizeHandle> & {
  withHandle?: boolean;
}) {
  return (
    <ResizablePrimitive.PanelResizeHandle
      {...props}
      className={cn(
        "relative group flex items-center justify-center",
        // 默认就是灰色线条
        "bg-slate-200 dark:bg-slate-700",
        // 水平和垂直方向样式
        "w-1.5 h-full data-[panel-group-direction=vertical]:w-full data-[panel-group-direction=vertical]:h-1",
        // hover 和拖拽反馈
        "hover:bg-slate-400 dark:hover:bg-slate-500",
        "data-[resize-handle-state=dragging]:bg-primary dark:data-[resize-handle-state=dragging]:bg-primary",
        "transition-colors duration-200 ease-in-out",
        className
      )}
    >
      {withHandle && (
        <div
          className={cn(
            "absolute z-10 flex items-center justify-center",
            "w-4 h-4 rounded-md bg-white dark:bg-neutral-900 border border-slate-300 dark:border-slate-600",
            "opacity-0 group-hover:opacity-100 shadow-sm transition-opacity duration-300"
          )}
        >
          <GripVerticalIcon className="w-2.5 h-2.5 text-slate-500 dark:text-slate-400" />
        </div>
      )}
    </ResizablePrimitive.PanelResizeHandle>
  );
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
