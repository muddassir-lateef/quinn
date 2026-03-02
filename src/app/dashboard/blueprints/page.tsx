'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Filter,
  Grid3X3,
  List,
  Clock,
  CheckCircle2,
  Sparkles,
  MoreHorizontal,
  Edit3,
  Trash2,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { EmptyBlueprints, EmptySearch } from '@/components/ui/empty-state';
import { Skeleton, SkeletonCard } from '@/components/ui/loading';
import type { Blueprint } from '@/types/database';

type ViewMode = 'grid' | 'list';
type StatusFilter = 'all' | 'draft' | 'in_progress' | 'completed';

const statusConfig = {
  draft: {
    label: 'Draft',
    color: 'bg-gray-100 text-gray-700',
    icon: Edit3,
  },
  in_progress: {
    label: 'In Progress',
    color: 'bg-blue-100 text-blue-700',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    color: 'bg-green-100 text-green-700',
    icon: CheckCircle2,
  },
};

export default function BlueprintsPage() {
  const { user } = useAuth();
  const [blueprints, setBlueprints] = useState<Blueprint[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchBlueprints();
    }
  }, [user]);

  async function fetchBlueprints() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('blueprints')
      .select('*')
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setBlueprints(data as Blueprint[]);
    }
    setLoading(false);
  }

  // Filter blueprints
  const filteredBlueprints = blueprints.filter((bp) => {
    const matchesSearch =
      searchQuery === '' ||
      bp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (bp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesStatus = statusFilter === 'all' || bp.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Get counts for each status
  const statusCounts = {
    all: blueprints.length,
    draft: blueprints.filter((bp) => bp.status === 'draft').length,
    in_progress: blueprints.filter((bp) => bp.status === 'in_progress').length,
    completed: blueprints.filter((bp) => bp.status === 'completed').length,
  };

  async function deleteBlueprint(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from('blueprints').delete().eq('id', id);
    if (!error) {
      setBlueprints((prev) => prev.filter((bp) => bp.id !== id));
    }
    setOpenDropdown(null);
  }

  async function duplicateBlueprint(blueprint: Blueprint) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('blueprints')
      .insert({
        user_id: user!.id,
        name: `${blueprint.name} (Copy)`,
        description: blueprint.description,
        status: 'draft',
        manifest: blueprint.manifest,
      })
      .select()
      .single();

    if (!error && data) {
      setBlueprints((prev) => [data as Blueprint, ...prev]);
    }
    setOpenDropdown(null);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1 max-w-md" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Blueprints</h1>
          <p className="text-gray-600 mt-1">
            {blueprints.length === 0
              ? 'Start your first project blueprint'
              : `${blueprints.length} blueprint${blueprints.length === 1 ? '' : 's'} total`}
          </p>
        </div>
        <Link
          href="/blueprint/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-white font-semibold rounded-xl hover:bg-primary-hover transition-colors shadow-md hover:shadow-lg"
        >
          <Plus className="w-5 h-5" />
          New Blueprint
        </Link>
      </div>

      {blueprints.length > 0 && (
        <>
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search blueprints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors"
              >
                <option value="all">All ({statusCounts.all})</option>
                <option value="draft">Drafts ({statusCounts.draft})</option>
                <option value="in_progress">In Progress ({statusCounts.in_progress})</option>
                <option value="completed">Completed ({statusCounts.completed})</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                title="Grid view"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(['all', 'draft', 'in_progress', 'completed'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  statusFilter === status
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status].label}
                <span className="ml-1.5 opacity-70">
                  {status === 'all' ? statusCounts.all : statusCounts[status]}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Content */}
      {blueprints.length === 0 ? (
        <EmptyBlueprints />
      ) : filteredBlueprints.length === 0 ? (
        <EmptySearch query={searchQuery} onClear={() => setSearchQuery('')} />
      ) : viewMode === 'grid' ? (
        <motion.div
          layout
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredBlueprints.map((blueprint) => (
              <BlueprintCard
                key={blueprint.id}
                blueprint={blueprint}
                isDropdownOpen={openDropdown === blueprint.id}
                onToggleDropdown={() =>
                  setOpenDropdown(openDropdown === blueprint.id ? null : blueprint.id)
                }
                onDelete={() => deleteBlueprint(blueprint.id)}
                onDuplicate={() => duplicateBlueprint(blueprint)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div layout className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filteredBlueprints.map((blueprint) => (
              <BlueprintListItem
                key={blueprint.id}
                blueprint={blueprint}
                isDropdownOpen={openDropdown === blueprint.id}
                onToggleDropdown={() =>
                  setOpenDropdown(openDropdown === blueprint.id ? null : blueprint.id)
                }
                onDelete={() => deleteBlueprint(blueprint.id)}
                onDuplicate={() => duplicateBlueprint(blueprint)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

interface BlueprintItemProps {
  blueprint: Blueprint;
  isDropdownOpen: boolean;
  onToggleDropdown: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

function BlueprintCard({
  blueprint,
  isDropdownOpen,
  onToggleDropdown,
  onDelete,
  onDuplicate,
}: BlueprintItemProps) {
  const status = statusConfig[blueprint.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="group relative bg-white rounded-2xl border border-gray-100 p-5 hover:border-gray-200 hover:shadow-lg transition-all"
    >
      <Link href={`/blueprint/${blueprint.id}`} className="block">
        {/* Status Badge */}
        <div className="flex items-center justify-between mb-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}
          >
            <StatusIcon className="w-3.5 h-3.5" />
            {status.label}
          </span>
          <span className="text-xs text-gray-400">
            {new Date(blueprint.updated_at).toLocaleDateString()}
          </span>
        </div>

        {/* Title & Description */}
        <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {blueprint.name}
        </h3>
        {blueprint.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mb-4">{blueprint.description}</p>
        )}
      </Link>

      {/* Dropdown Menu */}
      <div className="absolute top-4 right-4">
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleDropdown();
          }}
          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all"
        >
          <MoreHorizontal className="w-4 h-4 text-gray-500" />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -5 }}
              className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-100 shadow-lg py-1 z-10"
            >
              <Link
                href={`/blueprint/${blueprint.id}`}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <ExternalLink className="w-4 h-4" />
                Open
              </Link>
              <button
                onClick={onDuplicate}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
              >
                <Copy className="w-4 h-4" />
                Duplicate
              </button>
              <hr className="my-1 border-gray-100" />
              <button
                onClick={onDelete}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function BlueprintListItem({
  blueprint,
  isDropdownOpen,
  onToggleDropdown,
  onDelete,
  onDuplicate,
}: BlueprintItemProps) {
  const status = statusConfig[blueprint.status as keyof typeof statusConfig];
  const StatusIcon = status.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      transition={{ duration: 0.2 }}
      className="group relative bg-white rounded-xl border border-gray-100 p-4 hover:border-gray-200 hover:shadow-md transition-all"
    >
      <Link
        href={`/blueprint/${blueprint.id}`}
        className="flex items-center gap-4"
      >
        {/* Status Icon */}
        <div className={`p-2.5 rounded-lg ${status.color}`}>
          <StatusIcon className="w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 group-hover:text-primary transition-colors truncate">
            {blueprint.name}
          </h3>
          {blueprint.description && (
            <p className="text-sm text-gray-600 truncate">{blueprint.description}</p>
          )}
        </div>

        {/* Meta */}
        <div className="hidden sm:flex items-center gap-4 text-sm text-gray-500">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
            {status.label}
          </span>
          <span>{new Date(blueprint.updated_at).toLocaleDateString()}</span>
        </div>
      </Link>

      {/* Dropdown */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2">
        <button
          onClick={(e) => {
            e.preventDefault();
            onToggleDropdown();
          }}
          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-gray-100 transition-all"
        >
          <MoreHorizontal className="w-4 h-4 text-gray-500" />
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -5 }}
              className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-100 shadow-lg py-1 z-10"
            >
              <Link
                href={`/blueprint/${blueprint.id}`}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <ExternalLink className="w-4 h-4" />
                Open
              </Link>
              <button
                onClick={onDuplicate}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full text-left"
              >
                <Copy className="w-4 h-4" />
                Duplicate
              </button>
              <hr className="my-1 border-gray-100" />
              <button
                onClick={onDelete}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full text-left"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
