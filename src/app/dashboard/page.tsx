"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Plus,
  ArrowRight,
  Sparkles,
  Clock,
  Lightbulb,
  Target,
  Palette,
  FileText,
} from "lucide-react";

type BlueprintStatus = "draft" | "in_progress" | "completed";

// Placeholder data for recent blueprints
const RECENT_BLUEPRINTS: Array<{
  id: string;
  name: string;
  description: string;
  status: BlueprintStatus;
  currentStep: number;
  totalSteps: number;
  emoji: string;
  updatedAt: string;
}> = [
  {
    id: "1",
    name: "TaskFlow Pro",
    description: "Project management for remote teams",
    status: "in_progress",
    currentStep: 3,
    totalSteps: 6,
    emoji: "📋",
    updatedAt: "2 hours ago",
  },
  {
    id: "2",
    name: "FitTrack AI",
    description: "AI-powered fitness coaching app",
    status: "draft",
    currentStep: 1,
    totalSteps: 6,
    emoji: "🏋️",
    updatedAt: "Yesterday",
  },
];

const WIZARD_STEPS = [
  { icon: Lightbulb, label: "Idea", color: "from-amber-400 to-orange-500" },
  { icon: Target, label: "Audience", color: "from-blue-400 to-indigo-500" },
  { icon: FileText, label: "Market", color: "from-green-400 to-emerald-500" },
  { icon: Sparkles, label: "Value", color: "from-purple-400 to-violet-500" },
  { icon: Palette, label: "Brand", color: "from-pink-400 to-rose-500" },
  { icon: FileText, label: "PRD", color: "from-cyan-400 to-teal-500" },
];

export default function DashboardPage() {
  const { profile } = useAuth();

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="space-y-10">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
          Hey {firstName} 👋
        </h1>
        <p className="text-lg text-gray-500">
          Ready to turn another idea into reality?
        </p>
      </div>

      {/* Quick action card */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-3xl" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative p-8 md:p-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-2">
                Start a new blueprint
              </h2>
              <p className="text-green-100 font-medium max-w-md">
                Walk through our 6-step wizard to transform your idea into a
                complete project manifest.
              </p>
            </div>
            <Link
              href="/blueprint/new"
              className="inline-flex items-center gap-3 px-8 py-4 bg-white text-green-600 font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:scale-[1.02] shrink-0"
            >
              <Plus className="w-5 h-5" />
              New Blueprint
            </Link>
          </div>

          {/* Step preview */}
          <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {WIZARD_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={i}
                  className="flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur rounded-xl min-w-fit"
                >
                  <div
                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${step.color} flex items-center justify-center`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-white">
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent blueprints */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Recent Blueprints</h2>
          <Link
            href="/dashboard/blueprints"
            className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-gray-700 transition-colors"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {RECENT_BLUEPRINTS.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {RECENT_BLUEPRINTS.map((blueprint) => (
              <Link
                key={blueprint.id}
                href={`/blueprint/${blueprint.id}`}
                className="group bg-white rounded-2xl border-2 border-gray-100 p-6 hover:border-gray-200 hover:shadow-lg transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center text-2xl">
                    {blueprint.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 truncate">
                        {blueprint.name}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                          blueprint.status === "in_progress"
                            ? "bg-blue-100 text-blue-700"
                            : blueprint.status === "completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {blueprint.status === "in_progress"
                          ? "In Progress"
                          : blueprint.status === "completed"
                          ? "Completed"
                          : "Draft"}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate mb-3">
                      {blueprint.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mb-2">
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all"
                          style={{
                            width: `${
                              (blueprint.currentStep / blueprint.totalSteps) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        Step {blueprint.currentStep} of {blueprint.totalSteps}
                      </span>
                      <span className="flex items-center gap-1 text-gray-400">
                        <Clock className="w-3 h-3" />
                        {blueprint.updatedAt}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Lightbulb className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              No blueprints yet
            </h3>
            <p className="text-gray-500 mb-6">
              Create your first blueprint to start planning your SaaS idea
            </p>
            <Link
              href="/blueprint/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Blueprint
            </Link>
          </div>
        )}
      </section>

      {/* Tips section */}
      <section>
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Tips</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100">
            <span className="text-2xl mb-3 block">💡</span>
            <h3 className="font-bold text-gray-900 mb-2">Start with the problem</h3>
            <p className="text-sm text-gray-600">
              The best SaaS ideas solve real problems. Think about pain points
              you&apos;ve experienced.
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
            <span className="text-2xl mb-3 block">🎯</span>
            <h3 className="font-bold text-gray-900 mb-2">Know your audience</h3>
            <p className="text-sm text-gray-600">
              Be specific about who you&apos;re building for. &quot;Everyone&quot; is not a target
              market.
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
            <span className="text-2xl mb-3 block">🚀</span>
            <h3 className="font-bold text-gray-900 mb-2">Ship early, iterate</h3>
            <p className="text-sm text-gray-600">
              Your blueprint is a starting point. Real feedback from users is
              invaluable.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
