import { Plus, Search, FolderOpen, Sparkles } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && (
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          {icon}
        </div>
      )}
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm mb-6">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all hover:scale-[1.02]"
        >
          <Plus className="w-5 h-5" />
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function EmptyBlueprints() {
  return (
    <EmptyState
      icon={<FolderOpen className="w-8 h-8 text-gray-400" />}
      title="No blueprints yet"
      description="Create your first blueprint to start planning your SaaS idea"
      action={{
        label: "Create Blueprint",
        href: "/blueprint/new",
      }}
    />
  );
}

interface EmptySearchProps {
  query?: string;
  onClear?: () => void;
}

export function EmptySearch({ query, onClear }: EmptySearchProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-6">
        <Search className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
      <p className="text-gray-500 max-w-sm mb-6">
        {query
          ? `No blueprints match "${query}". Try a different search term.`
          : 'Try adjusting your search or filters to find what you\'re looking for'}
      </p>
      {onClear && (
        <button
          onClick={onClear}
          className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Clear search
        </button>
      )}
    </div>
  );
}

export function EmptyIdeas() {
  return (
    <EmptyState
      icon={<Sparkles className="w-8 h-8 text-gray-400" />}
      title="Start with an idea"
      description="Share your SaaS concept and let Quinn help you build a comprehensive blueprint"
      action={{
        label: "New Idea",
        href: "/blueprint/new",
      }}
    />
  );
}
