export default function ComingSoon({ title }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <div className="admin-card px-12 py-10">
        <p className="text-4xl">🚧</p>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-500">This section is coming soon.</p>
      </div>
    </div>
  );
}
