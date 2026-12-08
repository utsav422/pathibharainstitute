"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { adminApi } from "@/lib/admin-api";
import { getErrorMessage } from "@/lib/api-client";
import { useToast } from "@/providers/toast-provider";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type Values = z.infer<typeof schema>;

export function LoginForm() {
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const next = params.get("next");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });

  const login = useMutation({
    mutationFn: adminApi.login,
    onSuccess: (data) => {
      queryClient.setQueryData(["admin-me"], data.user);
      toast.success("Welcome back", `Signed in as ${data.user.full_name}.`);
      const destination = next && next.startsWith("/admin") ? next : "/admin/dashboard";
      window.location.replace(destination);
    },
    onError: (error) => toast.error("Sign in failed", getErrorMessage(error, "Check your email and password.")),
  });

  return (
    <form onSubmit={handleSubmit((values) => login.mutate(values))} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          Email address
        </label>
        <div className="relative">
          <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id="email" type="email" className="input pl-10" placeholder="you@example.com" {...register("email")} />
        </div>
        {errors.email ? <p className="mt-1 text-xs text-danger">{errors.email.message}</p> : null}
      </div>

      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <div className="relative">
          <LockKeyhole size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            className="input pl-10 pr-10"
            placeholder="••••••••"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password ? <p className="mt-1 text-xs text-danger">{errors.password.message}</p> : null}
      </div>

      <button type="submit" disabled={login.isPending} className="btn btn-primary w-full">
        {login.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
        {login.isPending ? "Signing in..." : "Sign in to dashboard"}
        {!login.isPending ? <ArrowRight size={16} /> : null}
      </button>

      <p className="text-center text-xs text-muted">
        This area is restricted to authorised staff. Sessions are protected with secure cookies.
      </p>
    </form>
  );
}
