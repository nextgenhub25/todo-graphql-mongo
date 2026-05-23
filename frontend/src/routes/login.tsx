import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { z } from 'zod';
import { useUserStore } from '../../lib/store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LOGIN_MUTATION, type LoginResponse } from '../context/AuthContext';
import { useMutation } from "@apollo/client/react";

interface LoginFormData {
  email: string;
  password: string;
}

const LOGIN_FIELDS: Array<{
  name: keyof LoginFormData;
  placeholder: string;
}> = [
  { name: 'email', placeholder: 'Enter your email' },
  { name: 'password', placeholder: '********' },
];

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const Route = createFileRoute('/login')({
  component: LoginPage,
});

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useUserStore();
  const [loginMutation, { loading }] = useMutation<LoginResponse>(LOGIN_MUTATION);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

const onSubmit = async (data: LoginFormData) => {
  try {
    const response = await loginMutation({
      variables: {
        email: data.email,
        password: data.password,
      },
    });

    const user = response.data?.login;
    if (!user) return;

    // ✅ STORE THE TOKEN IN LOCALSTORAGE
    if (user.token) {
      localStorage.setItem("token", user.token);
      // console.log("Token stored successfully"); // For debugging
    }

    setUser({
      ...user,
      id: typeof user.id === 'string' ? parseInt(user.id, 10) : user.id,
    });
    
    reset();
    navigate({ to: '/' });
  } catch (error) {
    console.error('Login failed:', error);
  }
};

  return (
    <div className="px-10 md:px-20">
      <div className="flex flex-col justify-center items-center gap-5 mt-10 rounded-xl shadow-xl max-w-md mx-auto py-10 px-6">
        <h2 className="text-2xl font-bold">Login</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          {LOGIN_FIELDS.map((field) => (
            <div key={field.name} className="flex flex-col gap-2 mb-4">
              <label htmlFor={field.name} className="font-medium capitalize">
                {field.name}
              </label>

              {field.name === 'password' ? (
                <div className="relative">
                  <input
                    id={field.name}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                    className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              ) : (
                <input
                  id={field.name}
                  type="email"
                  placeholder={field.placeholder}
                  {...register(field.name)}
                  className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
                />
              )}

              {errors[field.name] && (
                <p className="text-sm text-red-500">{errors[field.name]?.message}</p>
              )}
            </div>
          ))}

          <div className="flex flex-col gap-3 mt-4">
            <button
              type="submit"
              disabled={loading}
              className="bg-teal-500 text-white py-2 rounded-md hover:bg-teal-600 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <p className="text-sm text-gray-500 text-center">
              Don't have an account?{' '}
              <Link to="/register" className="text-teal-500 font-medium hover:underline">
                Register
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}