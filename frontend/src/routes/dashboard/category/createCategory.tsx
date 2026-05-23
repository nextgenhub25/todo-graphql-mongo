import { useMutation } from "@apollo/client";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import z from "zod";

import {
  CATEGORY_MUTATION,
  type CategoryResponse,
  type CategoryVariables,
} from "../../../context/AuthContext";

export const Route = createFileRoute(
  "/dashboard/category/createCategory"
)({
  component: RouteComponent,
});

interface CategoryFormData {
  name: string;
  slug: string;
}

const CATEGORY_FIELD: Array<{
  name: keyof CategoryFormData;
  placeholder: string;
  type: "text";
}> = [
    {
      name: "name",
      placeholder: "Enter category name",
      type: "text",
    },
    {
      name: "slug",
      placeholder: "Enter category slug",
      type: "text",
    },
  ];

const categorySchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters"),

  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters"),
});

function RouteComponent() {
  const [categoryMutation, { loading }] = useMutation<
    CategoryResponse,
    CategoryVariables
  >(CATEGORY_MUTATION);

  const navigate=useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
    },
  });

  const onSubmit = async (data: CategoryFormData) => {
    try {
      // @ts-ignore
      const res = await categoryMutation({
        variables: {
          name: data.name,
          slug: data.slug,
        },
      });

      // console.log(res);

      toast.success("Category registered successfully");
      navigate({to:'/dashboard/category/categories'})

      reset();
    } catch (error: any) {
      console.log("FULL ERROR:", error);
      console.log("GRAPHQL ERRORS:", error.graphQLErrors);
      console.log("NETWORK ERROR:", error.networkError);
      toast.error(error.message);
    }
  };

  return (
    <div className="px-10 md:px-20">
      <div className="flex flex-col justify-center items-center gap-5 mt-10 rounded-xl shadow-xl max-w-md mx-auto py-10 px-6">
        <h2 className="text-2xl font-bold">
          Register Category
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full"
        >
          {CATEGORY_FIELD.map((field) => (
            <div
              className="flex flex-col gap-2 mb-4"
              key={field.name}
            >
              <label className="font-medium capitalize">
                {field.name}
              </label>

              <input
                type={field.type}
                placeholder={field.placeholder}
                {...register(field.name)}
                className="border border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 p-2 rounded-md w-full"
              />

              {errors[field.name] && (
                <p className="text-sm text-red-500">
                  {errors[field.name]?.message}
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-teal-500 text-white py-2 rounded-md hover:bg-teal-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}