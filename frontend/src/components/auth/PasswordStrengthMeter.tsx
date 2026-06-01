import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface Props {
  password: string;
}

interface Strength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  color: string;
}

export function scorePassword(pw: string): Strength {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 14) score++;
  const clamped = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels = ["Too weak", "Weak", "Okay", "Good", "Strong"];
  const colors = [
    "bg-destructive",
    "bg-destructive",
    "bg-warning",
    "bg-primary",
    "bg-primary",
  ];
  return {
    score: clamped,
    label: labels[clamped] ?? "Too weak",
    color: colors[clamped] ?? "bg-destructive",
  };
}

export function PasswordStrengthMeter({ password }: Props) {
  const strength = useMemo(() => scorePassword(password), [password]);

  return (
    <div className="space-y-1.5" data-testid="password-strength">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors",
              i < strength.score ? strength.color : "bg-muted",
            )}
          />
        ))}
      </div>
      {password.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Password strength: <span className="font-medium text-foreground">{strength.label}</span>
        </p>
      )}
    </div>
  );
}
