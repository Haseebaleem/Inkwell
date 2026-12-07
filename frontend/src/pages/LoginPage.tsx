import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { loginRequest } from "@/api/auth";
import { useAuthStore } from "@/stores/authStore";

const loginFormSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof loginFormSchema>;

const DEMO_CREDENTIALS: { email: string; password: string } | null = {
  email: "demo@inkwell.local",
  password: "Demo12345",
};

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (data) => {
      setAuth(data);
      toast.success(`Welcome back, ${data.user.name}`);
      navigate("/dashboard", { replace: true });
    },
    onError: (err: unknown) => {
      if (err instanceof AxiosError) {
        const message =
          (err.response?.data as { message?: string } | undefined)?.message ??
          "Could not sign you in";
        toast.error(message);
        return;
      }
      toast.error("Could not sign you in");
    },
  });

  function onSubmit(values: FormValues) {
    mutation.mutate(values);
  }

  function fillDemo() {
    if (!DEMO_CREDENTIALS) return;
    setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
  }

  const busy = isSubmitting || mutation.isPending;

  return (
    <AuthBackground>
      <Card className="w-full max-w-md border-border/40 bg-card/70 backdrop-blur">
        <CardHeader className="space-y-1.5">
          <CardTitle className="text-2xl">Sign in to Inkwell</CardTitle>
          <CardDescription>Pick up where you left off.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
                aria-invalid={!!errors.password}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
            </Button>
          </form>

          <div className="mt-5 rounded-md border border-dashed border-border/60 p-3 text-xs text-muted-foreground">
            <div className="font-medium text-foreground mb-1">Demo credentials</div>
            <p>
              Try Inkwell with sample notes: <span className="font-mono">demo@inkwell.local</span> /{" "}
              <span className="font-mono">Demo12345</span>. It is a shared demo account, so other
              visitors can see and change its notes.
            </p>
            {DEMO_CREDENTIALS && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={fillDemo}
              >
                Fill demo credentials
              </Button>
            )}
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="text-primary hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthBackground>
  );
}
