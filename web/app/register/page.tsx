"use client";

import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Check, Compass, House } from "lucide-react";
import { registerSchema, type RegisterValues } from "@/lib/schemas";
import { useRegister } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { nextPath } from "@/lib/nextPath";
import { cn } from "@/lib/cn";
import photo from "@/public/photos/wine-tasting-3.jpg";
import { AuthCard } from "@/components/AuthCard";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";

const FIELDS = ["name", "email", "password", "role"] as const;

// Type guard: true only when the server's error path is one of our form fields.
function isField(path: string): path is keyof RegisterValues {
  return (FIELDS as readonly string[]).includes(path);
}

const ROLES = [
  {
    value: "CUSTOMER",
    title: "I want to book",
    text: "Find and book small group experiences.",
    Icon: Compass,
  },
  {
    value: "HOST",
    title: "I want to host",
    text: "List your experiences and dates.",
    Icon: House,
  },
] as const;

export default function RegisterPage() {
  const router = useRouter();
  const registerUser = useRegister();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    // Smart default: most people sign up to book.
    defaultValues: { role: "CUSTOMER" },
  });

  // useWatch re-renders only when the role changes, so the selected card updates.
  const role = useWatch({ control, name: "role" });

  const onSubmit = (values: RegisterValues) => {
    registerUser.mutate(values, {
      onSuccess: ({ user }) => {
        toast.success(`Your account is ready, ${user.name}`);
        router.push(nextPath() ?? (user.role === "HOST" ? "/host" : "/experiences"));
      },
      onError: (err) => {
        // 409: the email already has an account.
        if (err instanceof ApiError && err.status === 409) {
          setError("email", {
            message: "This email already has an account. Log in instead, or use another email.",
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
        // Anything else (network down, 500): general message above the button.
        setError("root", {
          message: "We could not reach Wonderly. Check your connection and try again.",
        });
      },
    });
  };

  return (
    <AuthCard
      photo={photo}
      title="Create your account"
      subtitle="Book small group experiences, or host your own."
      footer={{ text: "Already have an account?", linkText: "Log in", href: "/login" }}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-medium">How will you use Wonderly?</legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {ROLES.map(({ value, title, text, Icon }) => {
              const selected = role === value;
              return (
                // Selected state: border, fill and a check, so the choice is clear without color alone.
                <label
                  key={value}
                  className={cn(
                    "relative flex cursor-pointer flex-col gap-1 rounded-2xl border p-4 transition-colors duration-200",
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                    selected
                      ? "border-ink bg-sand"
                      : "border-line bg-surface hover:border-muted/50",
                  )}
                >
                  <input type="radio" value={value} className="sr-only" {...register("role")} />
                  <Icon className="size-5" aria-hidden />
                  <span className="mt-2 font-medium">{title}</span>
                  <span className="text-sm text-muted">{text}</span>
                  {selected && (
                    <span className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-ink text-paper">
                      <Check className="size-3" strokeWidth={3} aria-hidden />
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <TextField
          label="Name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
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
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register("password")}
        />

        <FormError message={errors.root?.message} />

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full"
          status={registerUser.isPending ? "loading" : "idle"}
          loadingText="Creating your account"
        >
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
