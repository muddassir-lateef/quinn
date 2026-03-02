"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { createClient } from "@/lib/supabase/client";
import { ArrowRight, ArrowLeft, Sparkles, Check } from "lucide-react";

const ROLES = [
  { id: "founder", label: "Founder / CEO", emoji: "🚀" },
  { id: "developer", label: "Developer", emoji: "💻" },
  { id: "designer", label: "Designer", emoji: "🎨" },
  { id: "product", label: "Product Manager", emoji: "📋" },
  { id: "marketer", label: "Marketer", emoji: "📢" },
  { id: "other", label: "Other", emoji: "✨" },
];

const GOALS = [
  { id: "validate", label: "Validate a new idea", emoji: "💡" },
  { id: "plan", label: "Plan a SaaS product", emoji: "📝" },
  { id: "research", label: "Research the market", emoji: "🔍" },
  { id: "brand", label: "Create brand identity", emoji: "🎯" },
  { id: "explore", label: "Just exploring", emoji: "🌟" },
];

export default function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || user?.user_metadata?.["full_name"] || "",
    companyName: "",
    role: "",
    goal: "",
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.fullName.trim().length > 0;
      case 2:
        return formData.role !== "";
      case 3:
        return formData.goal !== "";
      default:
        return false;
    }
  };

  const handleComplete = async () => {
    if (!user) return;

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: formData.fullName,
          company_name: formData.companyName || null,
          role: formData.role,
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;

      await refreshProfile();
      router.push("/dashboard");
    } catch (error) {
      console.error("Error completing onboarding:", error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-hidden relative">
      {/* Background gradients */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-green-100 via-emerald-50 to-transparent opacity-70 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-blue-100 via-sky-50 to-transparent opacity-60 blur-3xl" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 py-6">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/20">
                <span className="text-xl">✨</span>
              </div>
              <span className="text-xl font-extrabold text-gray-900">Quinn</span>
            </div>

            {/* Progress indicator */}
            <div className="flex items-center gap-2">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i + 1 <= step
                      ? "w-8 bg-gradient-to-r from-green-400 to-emerald-500"
                      : "w-2 bg-gray-200"
                  }`}
                />
              ))}
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-lg">
            {/* Step 1: Name */}
            {step === 1 && (
              <div className="animate-fadeIn">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-6">
                    <span className="text-3xl">👋</span>
                  </div>
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
                    Let&apos;s get started!
                  </h1>
                  <p className="text-lg text-gray-500">
                    What should we call you?
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Your name
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) =>
                        setFormData({ ...formData, fullName: e.target.value })
                      }
                      placeholder="John Doe"
                      className="w-full px-5 py-4 text-lg bg-white border-2 border-gray-200 rounded-2xl font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                      Company name <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) =>
                        setFormData({ ...formData, companyName: e.target.value })
                      }
                      placeholder="Acme Inc."
                      className="w-full px-5 py-4 text-lg bg-white border-2 border-gray-200 rounded-2xl font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-green-500 focus:ring-4 focus:ring-green-500/10 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Role */}
            {step === 2 && (
              <div className="animate-fadeIn">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-6">
                    <span className="text-3xl">💼</span>
                  </div>
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
                    What&apos;s your role?
                  </h1>
                  <p className="text-lg text-gray-500">
                    This helps us personalize your experience
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {ROLES.map((role) => (
                    <button
                      key={role.id}
                      onClick={() => setFormData({ ...formData, role: role.id })}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        formData.role === role.id
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-2xl mb-2 block">{role.emoji}</span>
                      <span className="font-bold text-gray-900">{role.label}</span>
                      {formData.role === role.id && (
                        <Check className="absolute top-3 right-3 w-5 h-5 text-green-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Goals */}
            {step === 3 && (
              <div className="animate-fadeIn">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-6">
                    <span className="text-3xl">🎯</span>
                  </div>
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
                    What brings you here?
                  </h1>
                  <p className="text-lg text-gray-500">
                    We&apos;ll tailor Quinn to help you best
                  </p>
                </div>

                <div className="space-y-3">
                  {GOALS.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => setFormData({ ...formData, goal: goal.id })}
                      className={`w-full p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all ${
                        formData.goal === goal.id
                          ? "border-green-500 bg-green-50"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <span className="text-2xl">{goal.emoji}</span>
                      <span className="font-bold text-gray-900">{goal.label}</span>
                      {formData.goal === goal.id && (
                        <Check className="ml-auto w-5 h-5 text-green-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between mt-10">
              {step > 1 ? (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-6 py-3 text-gray-600 font-bold hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < totalSteps ? (
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-green-500/30 hover:shadow-green-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] disabled:hover:scale-100"
                >
                  Continue
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={handleComplete}
                  disabled={!canProceed() || isSubmitting}
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-green-500/30 hover:shadow-green-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Setting up...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Let&apos;s go!
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
