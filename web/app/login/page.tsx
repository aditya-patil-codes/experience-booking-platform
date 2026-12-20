"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginValues } from "@/lib/schemas";
import { useLogin } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { nextPath } from "@/lib/nextPath";
import photo from "@/public/photos/cooking-class-3.jpg";
import { AuthCard } from "@/components/AuthCard";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";

export default function LoginPage() {
  const router = useRouter();
  const login = useLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    // Inline validation: check a field when the user leaves it, then on every key after that.
    mode: "onTouched",
  });

  const onSubmit = (values: LoginValues) => {
    login.mutate(values, {
      onSuccess: ({ user }) => {
        toast.success(`Welcome back, ${user.name}`);
        router.push(nextPath() ?? (user.role === "HOST" ? "/host" : "/"));
      },
      onError: (err) => {
        const message =
          err instanceof ApiError && err.status === 401
            ? "That email and password do not match. Check for typos, or create an account below."
            : "We could not reach Wonderly. Check your connection and try again.";
        setError("root", { message });
      },
    });
  };

  return (
    <AuthCard
      photo={photo}
      title="Welcome back"
      subtitle="Log in to see your bookings and saved experiences."
      footer={{ text: "New to Wonderly?", linkText: "Create an account", href: "/register" }}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <FormError message={errors.root?.message} />

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full"
          status={login.isPending ? "loading" : "idle"}
          loadingText="Logging in"
        >
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
