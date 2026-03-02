"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";

function SignInContent() {
  const { user, isLoading, signInWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  // Redirect if already signed in
  useEffect(() => {
    if (user && !isLoading) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Sign in failed:", err);
    }
  };

  return (
    <>
      {/* Logo and header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-green-400 to-emerald-500 shadow-xl shadow-green-500/30 mb-6">
          <span className="text-3xl">✨</span>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
          Welcome to Quinn
        </h1>
        <p className="text-lg text-gray-500 font-medium">
          Your AI co-pilot for SaaS ideation
        </p>
      </div>

      {/* Sign in card */}
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border-2 border-gray-100 shadow-2xl shadow-gray-200/50 p-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl">
            <p className="text-sm text-red-600 font-medium text-center">
              {error === "auth_callback_failed"
                ? "Authentication failed. Please try again."
                : "Something went wrong. Please try again."}
            </p>
          </div>
        )}

        <button
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white border-2 border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {isLoading ? (
            <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </>
          )}
        </button>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-400">
            By signing in, you agree to our{" "}
            <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-gray-600 hover:text-gray-900 font-medium">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>

      {/* Features preview */}
      <div className="mt-10 grid grid-cols-3 gap-4 text-center">
        <div className="p-4">
          <div className="text-2xl mb-2">💡</div>
          <p className="text-sm font-semibold text-gray-600">Ideation</p>
        </div>
        <div className="p-4">
          <div className="text-2xl mb-2">🎯</div>
          <p className="text-sm font-semibold text-gray-600">Strategy</p>
        </div>
        <div className="p-4">
          <div className="text-2xl mb-2">📋</div>
          <p className="text-sm font-semibold text-gray-600">Blueprints</p>
        </div>
      </div>
    </>
  );
}

function SignInFallback() {
  return (
    <>
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-br from-green-400 to-emerald-500 shadow-xl shadow-green-500/30 mb-6">
          <span className="text-3xl">✨</span>
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3">
          Welcome to Quinn
        </h1>
        <p className="text-lg text-gray-500 font-medium">
          Your AI co-pilot for SaaS ideation
        </p>
      </div>
      <div className="bg-white/80 backdrop-blur-xl rounded-3xl border-2 border-gray-100 shadow-2xl shadow-gray-200/50 p-8">
        <div className="w-full h-14 bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    </>
  );
}

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-white overflow-hidden relative">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Main gradient blobs */}
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-green-200 via-emerald-100 to-transparent opacity-60 blur-3xl animate-blob" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-200 via-sky-100 to-transparent opacity-50 blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute top-1/2 left-0 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-purple-200 via-violet-100 to-transparent opacity-40 blur-3xl animate-blob animation-delay-4000" />
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-amber-200 via-yellow-100 to-transparent opacity-50 blur-3xl animate-blob animation-delay-3000" />
        
        {/* Floating shapes */}
        <div className="absolute top-20 right-20 w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-3xl rotate-12 opacity-80 animate-float" />
        <div className="absolute bottom-32 left-20 w-16 h-16 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full opacity-70 animate-float animation-delay-1000" />
        <div className="absolute top-1/3 left-16 w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl -rotate-12 opacity-60 animate-float animation-delay-2000" />
        <div className="absolute bottom-1/3 right-16 w-14 h-14 bg-gradient-to-br from-pink-400 to-rose-500 rounded-xl rotate-45 opacity-50 animate-float animation-delay-3000" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <Suspense fallback={<SignInFallback />}>
            <SignInContent />
          </Suspense>
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -30px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(30px, 30px) scale(1.05); }
        }
        
        .animate-blob {
          animation: blob 12s ease-in-out infinite;
        }
        
        .animation-delay-1000 { animation-delay: 1s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-3000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
}
