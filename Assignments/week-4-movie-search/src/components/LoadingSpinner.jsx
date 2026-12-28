function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-400" />
      <p className="text-sm font-medium text-emerald-300">{label}</p>
    </div>
  );
}

export default LoadingSpinner;
