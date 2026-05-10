"use client";

import * as React from "react";
import { 
  Search, 
  X, 
  Layers, 
  Truck, 
  Users, 
  Briefcase, 
  FileText, 
  Loader2,
  ListTodo,
  Plus,
  Settings,
  LayoutDashboard,
  HelpCircle,
  ArrowRight,
  History,
  GitPullRequest
} from "lucide-react";
import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const iconMap: Record<string, any> = {
  Layers, 
  Truck, 
  Users, 
  Briefcase, 
  FileText,
  ListTodo,
  Plus,
  Settings,
  LayoutDashboard,
  HelpCircle,
  History,
  GitPullRequest
};

interface SearchItem {
  id: string;
  name: string;
  subtitle?: string;
  href: string;
  iconName: string;
  shortcut?: string;
}

interface SearchCategory {
  category: string;
  items: SearchItem[];
}

export function GlobalSearch() {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchCategory[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  // Keyboard shortcut to open
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    const handleOpenSearch = () => {
      setOpen(true);
    };

    document.addEventListener("keydown", down);
    document.addEventListener("open-search", handleOpenSearch);
    
    return () => {
      document.removeEventListener("keydown", down);
      document.removeEventListener("open-search", handleOpenSearch);
    };
  }, []);

  // Fetch results
  React.useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, []);

  const staticNav: SearchCategory = {
    category: "Platform",
    items: [
      { id: "nav-dash", name: "Dashboard", href: "/dashboard", iconName: "LayoutDashboard", shortcut: "G D" },
      { id: "nav-samples", name: "Samples Gallery", href: "/samples", iconName: "Layers", shortcut: "G S" },
      { id: "nav-projects", name: "Projects", href: "/projects", iconName: "Briefcase", shortcut: "G P" },
      { id: "nav-tasks", name: "Tasks", href: "/tasks", iconName: "ListTodo", shortcut: "G T" },
      { id: "nav-settings", name: "Settings", href: "/settings", iconName: "Settings", shortcut: "G ," },
    ]
  };

  const quickActions: SearchCategory = {
    category: "Quick Actions",
    items: [
      { id: "act-sample", name: "Create New Sample", href: "/samples/new", iconName: "Plus" },
      { id: "act-project", name: "Create New Project", href: "/projects/new", iconName: "Plus" },
      { id: "act-help", name: "Help & Documentation", href: "/help", iconName: "HelpCircle" },
    ]
  };

  return (
    <>
      <button 
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 px-4 py-2 bg-navy-800 border border-white/5 rounded-xl text-text-muted hover:border-white/10 transition-all text-sm group"
      >
        <Search className="w-4 h-4 group-hover:text-brand-teal" />
        <span className="hidden sm:inline">Search platform...</span>
        <div className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 bg-navy-900 border border-white/10 rounded text-[10px] font-bold">
          <span className="text-[10px]">⌘</span>
          <span>K</span>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[100] bg-navy-900/80 backdrop-blur-sm"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 pointer-events-none">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="w-full max-w-2xl bg-navy-800 border border-white/10 rounded-3xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col"
                  >
                    <VisuallyHidden.Root>
                      <Dialog.Title>Global Search</Dialog.Title>
                      <Dialog.Description>Search for samples, projects, tasks and more across the platform.</Dialog.Description>
                    </VisuallyHidden.Root>

                    <Command className="flex flex-col h-full focus-within:ring-0">
                      <div className="flex items-center px-6 py-4 border-b border-white/5">
                        <Search className="w-5 h-5 text-brand-teal mr-3" />
                        <Command.Input
                          autoFocus
                          placeholder="Search samples, projects, tasks..."
                          className="flex-1 bg-transparent border-none text-base outline-none text-white placeholder:text-text-muted focus:ring-0"
                          value={query}
                          onValueChange={setQuery}
                        />
                        {isLoading && <Loader2 className="w-4 h-4 text-brand-teal animate-spin ml-2" />}
                        <button onClick={() => setOpen(false)} className="ml-4 p-1.5 hover:bg-white/5 rounded-lg text-text-muted transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <Command.List className="max-h-[60vh] overflow-y-auto p-2 scrollbar-thin focus:outline-none">
                        <Command.Empty className="py-12 text-center text-sm text-text-muted">
                          No results found for "<span className="text-white font-medium">{query}</span>"
                        </Command.Empty>

                        {query.length < 2 && (
                          <>
                            <CommandGroup heading="Platform" items={staticNav.items} onSelect={(href) => runCommand(() => router.push(href))} />
                            <CommandGroup heading="Quick Actions" items={quickActions.items} onSelect={(href) => runCommand(() => router.push(href))} />
                          </>
                        )}

                        {results.map((category) => (
                          <CommandGroup 
                            key={category.category} 
                            heading={category.category} 
                            items={category.items} 
                            onSelect={(href) => runCommand(() => router.push(href))} 
                          />
                        ))}
                      </Command.List>

                      <div className="px-6 py-3 bg-navy-900/50 border-t border-white/5 flex justify-between items-center text-[10px] font-bold text-text-muted uppercase tracking-widest">
                        <div className="flex gap-4">
                          <span className="flex items-center gap-1.5">
                            <kbd className="px-1.5 py-0.5 bg-navy-800 border border-white/10 rounded">↑↓</kbd>
                            Navigate
                          </span>
                          <span className="flex items-center gap-1.5">
                            <kbd className="px-1.5 py-0.5 bg-navy-800 border border-white/10 rounded">↵</kbd>
                            Select
                          </span>
                        </div>
                        <span className="flex items-center gap-1.5">
                          <kbd className="px-1.5 py-0.5 bg-navy-800 border border-white/10 rounded">ESC</kbd>
                          Close
                        </span>
                      </div>
                    </Command>
                  </motion.div>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        )}
      </AnimatePresence>
    </>
  );
}

function CommandGroup({ heading, items, onSelect }: { heading: string, items: SearchItem[], onSelect: (href: string) => void }) {
  return (
    <Command.Group 
      heading={
        <div className="px-3 py-2 text-[10px] font-bold text-brand-teal/60 uppercase tracking-widest">
          {heading}
        </div>
      }
      className="overflow-hidden"
    >
      {items.map((item) => {
        const Icon = iconMap[item.iconName] || FileText;
        return (
          <Command.Item
            key={item.id}
            onSelect={() => onSelect(item.href)}
            className="flex items-center justify-between p-3 rounded-xl cursor-default select-none outline-none aria-selected:bg-brand-teal/10 aria-selected:text-brand-teal group transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-navy-900 border border-white/5 group-aria-selected:border-brand-teal/20 text-text-muted group-aria-selected:text-brand-teal transition-colors">
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white group-aria-selected:text-brand-teal transition-colors">
                  {item.name}
                </span>
                {item.subtitle && (
                  <span className="text-xs text-text-muted">
                    {item.subtitle}
                  </span>
                )}
              </div>
            </div>
            {item.shortcut ? (
              <div className="flex gap-1">
                {item.shortcut.split(" ").map((s) => (
                  <kbd key={s} className="px-1.5 py-0.5 bg-navy-900 border border-white/10 rounded text-[9px] text-text-muted group-aria-selected:border-brand-teal/20 group-aria-selected:text-brand-teal/60 transition-colors">
                    {s}
                  </kbd>
                ))}
              </div>
            ) : (
              <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-aria-selected:opacity-100 group-aria-selected:translate-x-1 transition-all" />
            )}
          </Command.Item>
        );
      })}
    </Command.Group>
  );
}
