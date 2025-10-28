import DmsSidebar from "./DmsSidebar";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";

export default function DmsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ResizablePanelGroup direction="horizontal" className="flex h-full">
      <ResizablePanel defaultSize={22} minSize={14} maxSize={40} className="h-full">
        <DmsSidebar />
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel minSize={30} defaultSize={78} className="h-full">
        <div className="flex-1 h-full">{children}</div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
} 