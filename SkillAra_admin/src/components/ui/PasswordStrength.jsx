import { getPasswordStrength } from "../create-tenant/validation.js";

export default function PasswordStrength({ password }) {
  const { score, label, color } = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
              i <= score ? color : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500">Password strength: {label}</p>
    </div>
  );
}
