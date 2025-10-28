// EventCalendarToolbar.tsx
import React from 'react';
import { ToolbarProps, View as RbcViewType, Messages as RbcMessages, NavigateAction } from "react-big-calendar";
import { Button } from "@/components/ui/button"; 
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"; 


const EventCalendarToolbar: React.FC<ToolbarProps> = (toolbar) => {
  const {
    localizer: { messages },
    label,
    view: activeView, 
    views: currentViewsConfig, 
    onNavigate: toolbarOnNavigate, 
    onView: toolbarOnView,      
  } = toolbar;

  let viewNamesToShow: RbcViewType[];
  if (Array.isArray(currentViewsConfig)) {
    viewNamesToShow = currentViewsConfig as RbcViewType[];
  } else {
    // 如果 currentViewsConfig 是对象, 我们需要提取键 (即视图名称)
    viewNamesToShow = (Object.keys(currentViewsConfig) as RbcViewType[]).filter(
      (key) => currentViewsConfig[key as RbcViewType]
    );
  }

  const navButtonBase = "border-slate-300 text-slate-600 hover:bg-slate-100 hover:text-slate-800 hover:border-slate-400";
  const viewButtonBase = "capitalize transition-colors duration-150 ease-in-out px-2.5 h-8 sm:h-9 sm:px-3 rounded-md font-medium text-sm";
  const activeViewBase = "bg-purple-600 hover:bg-purple-700 text-white shadow-sm";
  const inactiveViewBase = "text-slate-700 hover:bg-purple-100 hover:text-purple-700";

  return (
    <div className="p-2 bg-white/70 backdrop-blur-sm flex flex-col sm:flex-row justify-between items-center gap-2 mb-3 rounded-lg shadow-sm">
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={() => toolbarOnNavigate('TODAY')} className={navButtonBase}>
          {(messages as RbcMessages).today || 'Today'}
        </Button>
        <Button variant="outline" size="icon" onClick={() => toolbarOnNavigate('PREV')} className={`${navButtonBase} w-8 h-8 sm:w-9 sm:h-9`} aria-label={String((messages as RbcMessages).previous || 'Previous')}>
          <ChevronLeftIcon className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="icon" onClick={() => toolbarOnNavigate('NEXT')} className={`${navButtonBase} w-8 h-8 sm:w-9 sm:h-9`} aria-label={String((messages as RbcMessages).next || 'Next')}>
          <ChevronRightIcon className="h-4 w-4" />
        </Button>
      </div>
      <h2 className="text-xl font-semibold text-purple-700 order-first sm:order-none py-1">
        {label}
      </h2>
      <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg shadow-inner">
        {viewNamesToShow.map((viewName: RbcViewType) => (
          <Button
            key={viewName}
            variant="ghost"
            onClick={() => toolbarOnView(viewName)}
            className={`${viewButtonBase} ${activeView === viewName ? activeViewBase : inactiveViewBase}`}
          >
            {(messages as RbcMessages)[viewName] || viewName.charAt(0).toUpperCase() + viewName.slice(1)}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default EventCalendarToolbar;