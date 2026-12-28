function ErrorMessage({ message }) {
  return (
    <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-center text-sm font-medium text-red-200">
      ⚠️ {message}
    </div>
  );
}

export default ErrorMessage;
