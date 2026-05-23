import { useMutation, useQuery } from "@apollo/client"
import { zodResolver } from "@hookform/resolvers/zod"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { z } from "zod"
import { useState } from "react"

import {
  QUERY_ALL_CATEGORIES,
  TODOS_MUTATION,
  type TodosResponse,
  type TodosVariable,
} from "../../../context/AuthContext"

export const Route = createFileRoute("/dashboard/todos/createTodos")({
  component: RouteComponent,
})

interface Category {
  id: string
  name: string
  slug: string
}

interface CategoriesResponse {
  categories: Category[]
}

interface TodosFormData {
  title: string
  category: string
  description: string
  price: number
  image: FileList
  status: string
  priority: string
}

type FieldType =
  | "text"
  | "number"
  | "file"
  | "select"

const TODOS_FIELD: Array<{
  name: keyof TodosFormData
  placeholder: string
  type: FieldType
}> = [
    {
      name: "title",
      placeholder: "Enter title",
      type: "text",
    },
    {
      name: "category",
      placeholder: "Select category",
      type: "select",
    },
    {
      name: "description",
      placeholder: "Enter description",
      type: "text",
    },
    {
      name: "price",
      placeholder: "Enter Price",
      type: "number"
    },
    {
      name: "image",
      placeholder: "",
      type: "file",
    },
    {
      name: "status",
      placeholder: "Select status",
      type: "select",
    },
    {
      name: "priority",
      placeholder: "Select priority",
      type: "select",
    },
  ]

export const todosSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters"),

  category: z
    .string()
    .min(1, "Please select a category"),

  description: z
    .string()
    .min(10, "Description must be at least 10 characters"),

  price: z.coerce
    .number()
    .min(1, "Price must be greater than 0"),

  image: z
    .any()
    .refine((files) => files?.length > 0, "Image is required"),

  status: z.enum(["pending", "completed"], {
    message: "Select valid status",
  }),

  priority: z.enum(["low", "medium", "high"], {
    message: "Select valid priority",
  }),
})

function RouteComponent() {
  const navigate = useNavigate()

  const [imagePreview, setImagePreview] =
    useState<string>("")

  const [todosMutation, { loading }] =
    useMutation<
      TodosResponse,
      TodosVariable
    >(TODOS_MUTATION)

  const { data: categoryData } =
    useQuery<CategoriesResponse>(
      QUERY_ALL_CATEGORIES
    )

  const categories =
    categoryData?.categories || []

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TodosFormData>({
    // @ts-ignore
    resolver: zodResolver(todosSchema),
    defaultValues: {
      title: "",
      category: "",
      description: "",
      price: 1,
      status: "pending",
      priority: "medium",
    },
  })

  const onSubmit = async (
    data: TodosFormData
  ) => {
    try {
      const file = data.image?.[0]
const res = await todosMutation({
  variables: {
    title: data.title,
    category: data.category,
    description: data.description,
    price: Number(data.price),
    image: file,
    status: data.status,
    priority: data.priority,
  },
})

      console.log(res)

      toast.success(
        "Todo created successfully"
      )

      setImagePreview("")

      navigate({
        to: "/dashboard/todos/",
      })

      reset()
    } catch (error: any) {
      console.log("FULL ERROR:", error)
      console.log(
        "GRAPHQL:",
        error.graphQLErrors
      )
      console.log(
        "NETWORK:",
        error.networkError
      )

      toast.error(
        error.message ||
        "Something went wrong"
      )
    }
  }

  const renderField = (
    field: (typeof TODOS_FIELD)[number]
  ) => {
    if (field.name === "category") {
      return (
        <select
          {...register("category")}
          className="border p-2 rounded w-full"
        >
          <option value="">
            Select Category
          </option>

          {categories.map((cat) => (
            <option
              key={cat.id}
              value={cat.id}
            >
              {cat.name}
            </option>
          ))}
        </select>
      )
    }

    if (field.name === "status") {
      return (
        <select
          {...register("status")}
          className="border p-2 rounded w-full"
        >
          <option value="">
            Select Status
          </option>

          <option value="pending">
            Pending
          </option>

          <option value="completed">
            Completed
          </option>
        </select>
      )
    }

    if (field.name === "priority") {
      return (
        <select
          {...register("priority")}
          className="border p-2 rounded w-full"
        >
          <option value="">
            Select Priority
          </option>

          <option value="low">
            Low
          </option>

          <option value="medium">
            Medium
          </option>

          <option value="high">
            High
          </option>
        </select>
      )
    }

    if (field.name === "image") {
      return (
        <div className="flex flex-col gap-3">
          <input
            type="file"
            accept="image/*"
            className="border p-2 rounded w-full"
            {...register("image", {
              onChange: (e) => {
                const file =
                  e.target.files?.[0]

                if (file) {
                  setImagePreview(
                    URL.createObjectURL(file)
                  )
                }
              },
            })}
          />

          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full h-52 object-cover rounded-lg border"
            />
          )}
        </div>
      )
    }

    return (
      <input
        type={field.type}
        placeholder={field.placeholder}
        className="border p-2 rounded w-full"
        {...register(field.name)}
      />
    )
  }

  return (
    <div className="px-10 md:px-20">
      <div className="flex flex-col justify-center items-center gap-5 rounded-xl shadow-xl max-w-md mx-auto py-6 px-6">
        <h2 className="text-2xl font-bold">
          Register Todo
        </h2>

        <form
          className="w-full"
          // @ts-ignore
          onSubmit={handleSubmit(onSubmit)}
        >
          {TODOS_FIELD.map((field) => (
            <div
              key={field.name}
              className="flex flex-col gap-2 mb-4"
            >
              {renderField(field)}

              {errors[field.name] && (
                <p className="text-sm text-red-500">
                  {
                    errors[field.name]
                      ?.message as string
                  }
                </p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer w-full bg-teal-500 text-white py-2 rounded-md hover:bg-teal-600 disabled:opacity-50"
          >
            {loading
              ? "Registering..."
              : "Register"}
          </button>
        </form>
      </div>
    </div>
  )
}