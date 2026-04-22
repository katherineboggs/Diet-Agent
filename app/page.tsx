export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0f]">
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <span className="text-3xl">🥗</span>
        </div>
        <h1 className="text-5xl font-bold tracking-tight text-white">
          Diet Agent
        </h1>
        <p className="max-w-sm text-base text-slate-400 leading-relaxed">
          Your AI-powered nutrition and meal planning assistant.
        </p>
      </div>
    </main>
  );
}
