import { useMutation } from "@apollo/client";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { REGISTER_MUTATION, type RegisterResponse } from "../context/AuthContext";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

export const Route = createFileRoute("/register")({
  component: RouteComponent,
});

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

const REGISTER_FIELDS: Array<{
  name: keyof RegisterFormData;
  placeholder?: string;
  type?: "text" | "email" | "password" | "select";
}> = [
  { name: "name", placeholder: "Enter your name", type: "text" },
  { name: "email", placeholder: "Enter your email", type: "email" },
  { name: "password", placeholder: "*******", type: "password" },
  { name: "confirmPassword", placeholder: "*******", type: "password" },
  { name: "role", type: "select" },
];

const registerSchema = z
  .object({
    name: z.string().min(6, "Must be at least 6 chars"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 chars"),
    confirmPassword: z.string(),
    role: z.string().min(1, "Select a role"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function RouteComponent() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const [registerMutation, { loading }] =
    useMutation<RegisterResponse>(REGISTER_MUTATION);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      // @ts-ignore
      const res = await registerMutation({
        variables: {
          name: data.name,
          email: data.email,
          password: data.password,
          role: data.role,
        },
      });

      // console.log(res);

      toast.success("Registration successful");
      reset();
      navigate({ to: "/login" });
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Registration failed");
    }
  };

  return (
    <div className="px-10 md:px-20">
      <div className="flex flex-col justify-center items-center gap-5 mt-10 rounded-xl shadow-xl max-w-md mx-auto py-10 px-6">
        <h2 className="text-2xl font-bold">Register</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          {REGISTER_FIELDS.map((field) => (
            <div className="flex flex-col gap-2 mb-4" key={field.name}>
              <label className="font-medium capitalize">
                {field.name}
              </label>

              {/* SELECT FIELD */}
              {field.type === "select" ? (
                <select
                  {...register("role")}
                  className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
                >
                  <option value="">Select role</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              ) : field.type === "password" ? (
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                    className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              ) : (
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  {...register(field.name)}
                  className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
                />
              )}

              {errors[field.name] && (
                <p className="text-sm text-red-500">
                  {errors[field.name]?.message}
                </p>
              )}
            </div>
          ))}

          <div className="flex flex-col gap-3 mt-4">
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer bg-teal-500 text-white py-2 rounded-md hover:bg-teal-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Registering..." : "Register"}
            </button>

            <p className="text-sm text-gray-500 text-center">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-teal-500 font-medium hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}