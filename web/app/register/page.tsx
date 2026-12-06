"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterValues } from "@/lib/schemas";
import { useRegister } from "@/lib/auth";
import { ApiError } from "@/lib/api";

const FIELDS = ["name", "email", "password", "role"] as const;

// Type guard: true only when the server's error path is one of our form fields.
function isField(path: string): path is keyof RegisterValues {
  return (FIELDS as readonly string[]).includes(path);
}

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "CUSTOMER" },
  });

  const onSubmit = (values: RegisterValues) => {
    registerUser.mutate(values, {
      onSuccess: () => router.push("/"),
      onError: (err) => {
        // 409: the email already has an account.
        if (err instanceof ApiError && err.status === 409) {
          setError("email", {
            message: "An account with this email already exists",
          });
          return;
        }
        // 400: the server's Zod rejected fields; show each under its input.
        if (err instanceof ApiError && err.status === 400 && err.details) {
          let shown = false;
          for (const d of err.details) {
            if (isField(d.path)) {
              setError(d.path, { message: d.message });
              shown = true;
            }
          }
          if (shown) return;
        }
        // Anything else (network down, 500): general message at the bottom.
        setError("root", { message: "Something went wrong, try again." });
      },
    });
  };

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-semibold">Create account</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
        <div>
          <input
            {...register("name")}
            type="text"
            placeholder="Name"
            className="w-full rounded border p-2"
          />
          {errors.name && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <input
            {...register("email")}
            type="email"
            placeholder="Email"
            className="w-full rounded border p-2"
          />
          {errors.email && (
            <p className="text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <input
            {...register("password")}
            type="password"
            placeholder="Password (at least 8 characters)"
            className="w-full rounded border p-2"
          />
          {errors.password && (
            <p className="text-sm text-red-600">{errors.password.message}</p>
          )}
        </div>

        <div>
          <select {...register("role")} className="w-full rounded border p-2">
            <option value="CUSTOMER">I want to book experiences</option>
            <option value="HOST">I want to host experiences</option>
          </select>
          {errors.role && (
            <p className="text-sm text-red-600">{errors.role.message}</p>
          )}
        </div>

        {errors.root && (
          <p className="text-sm text-red-600">{errors.root.message}</p>
        )}

        <button
          type="submit"
          disabled={registerUser.isPending}
          className="rounded bg-black p-2 text-white disabled:opacity-50"
        >
          {registerUser.isPending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
