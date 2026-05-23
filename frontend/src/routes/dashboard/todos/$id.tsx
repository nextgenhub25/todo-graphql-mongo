import {
  useMutation,
  useQuery,
} from "@apollo/client"

import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router"

import { useState } from "react"

import toast from "react-hot-toast"

import {
  DELETE_TODOS,
  QUERY_ALL_CATEGORIES,
  QUERY_ALL_TODOS,
  QUERY_SINGLE_TODOS,
  UPDATE_TODOS,
} from "../../../context/AuthContext"
import { useCartStore } from "../../../../lib/store"

// Import the cart store


type Category = {
  id: string
  name: string
  slug: string
}

type Todos = {
  id: string
  title: string
  category: Category | null
  description: string
  price: number
  image: string
  status: string
  priority: string
}

type CategoriesResponse = {
  categories: Category[]
}

type SingleTodosResponse = {
  todo: Todos
}

type TodosResponse = {
  todos: Todos[]
}

// CartItem type (you can import this from store.ts if exported)
interface CartItem {
  id: string;
  title: string;
  description: string;
  price: number;
  status: string;
  priority: string;
  image: string;
  userId: string;
  quantity: number;
  category: {
    id: string;
    name: string;
    slug: string;
  } | null;
}

export const Route = createFileRoute(
  "/dashboard/todos/$id"
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = useParams({
    from: "/dashboard/todos/$id",
  })

  const navigate = useNavigate()

  // Get cart functions
  const addToCart = useCartStore((state:any) => state.addToCart)

  const [isEditing, setIsEditing] =
    useState(false)

  const [editForm, setEditForm] =
    useState({
      title: "",
      category: "",
      description: "",
      price: 0,
      image: null as File | null,
      status: "",
      priority: "",
    })

  const [imagePreview, setImagePreview] =
    useState("")

  const {
    data,
    loading,
    error,
  } = useQuery<SingleTodosResponse>(
    QUERY_SINGLE_TODOS,
    {
      variables: { id },
    }
  )
// console.log(data)
  const { data: categoriesData } =
    useQuery<CategoriesResponse>(
      QUERY_ALL_CATEGORIES
    )

  const [
    deleteTodos,
    { loading: deleteLoading },
  ] = useMutation(DELETE_TODOS, {
    update(cache) {
      cache.evict({
        id: `Todos:${id}`,
      })

      try {
        const existingTodos =
          cache.readQuery<TodosResponse>({
            query: QUERY_ALL_TODOS,
          })

        if (existingTodos) {
          cache.writeQuery({
            query: QUERY_ALL_TODOS,
            data: {
              todos:
                existingTodos.todos.filter(
                  (todo) =>
                    todo.id !== id
                ),
            },
          })
        }
      } catch (error) {
        console.log(
          "Todos list not in cache"
        )
      }

      cache.gc()
    },
  })

  const [
    updateTodos,
    { loading: updateLoading },
  ] = useMutation(UPDATE_TODOS, {
    update(cache, { data }) {
      if (!data) return

      cache.writeQuery({
        query: QUERY_SINGLE_TODOS,
        variables: { id },
        data: {
          todo:
            data.updateTodos.todos,
        },
      })

      try {
        const existingTodos =
          cache.readQuery<TodosResponse>({
            query: QUERY_ALL_TODOS,
          })

        if (existingTodos) {
          const updatedTodos =
            existingTodos.todos.map(
              (todo) =>
                todo.id === id
                  ? data
                    .updateTodos
                    .todos
                  : todo
            )

          cache.writeQuery({
            query: QUERY_ALL_TODOS,
            data: {
              todos: updatedTodos,
            },
          })
        }
      } catch (error) {
        console.log(
          "Todos list not in cache"
        )
      }
    },
  })

  // Handle Add to Cart
  const handleAddToCart = () => {
    if (data?.todo) {
      const cartItem: CartItem = {
        id: data.todo.id,
        title: data.todo.title,
        description: data.todo.description,
        price: data.todo.price || 0,
        status: data.todo.status,
        priority: data.todo.priority,
        image: data.todo.image,
        userId: "", // You can get this from userStore if needed
        quantity: 1,
        category: data.todo.category ? {
          id: data.todo.category.id,
          name: data.todo.category.name,
          slug: data.todo.category.slug
        } : null
      }
      
      addToCart(cartItem)
      toast.success("Added to cart successfully!")
    }
  }

  const handleDelete = async () => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this todo?"
      )

    if (!confirmDelete) return

    try {
      await deleteTodos({
        variables: { id },
      })

      toast.success(
        "Todo deleted successfully"
      )

      navigate({
        to: "/dashboard/todos",
      })
    } catch (error) {
      console.error(error)

      toast.error(
        "Failed to delete todo"
      )
    }
  }

  const handleEdit = () => {
    if (data?.todo) {
      setEditForm({
        title: data.todo.title,
        category:
          data.todo.category?.id || "",
        description:
          data.todo.description,
        price: data.todo.price,
        image: null,
        status: data.todo.status,
        priority:
          data.todo.priority,
      })
      setImagePreview(
        `http://localhost:7200/${data.todo.image}`
      )

      setIsEditing(true)
    }
  }

  const handleUpdate = async (
    e: React.FormEvent
  ) => {
    e.preventDefault()

    try {
      const file = editForm.image;

      await updateTodos({
        variables: {
          id,
          title: editForm.title,
          category: editForm.category,
          description: editForm.description,
          price: editForm.price,
          image: file ? file : undefined,
          status: editForm.status,
          priority: editForm.priority,
        },
      });

      toast.success(
        "Todo updated successfully"
      )

      setIsEditing(false)
    } catch (error) {
      console.error(error)

      toast.error(
        "Failed to update todo"
      )
    }
  }

  const handleInputChange = (
    e: React.ChangeEvent<
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
    >
  ) => {
    setEditForm({
      ...editForm,
      [e.target.name]:
        e.target.name === "price"
          ? Number(e.target.value)
          : e.target.value,
    })
  }

  const inputFields = [
    {
      label: "Title",
      name: "title",
      type: "text",
    },
    {
      label: "Price",
      name: "price",
      type: "number",
    },
  ]

  const selectFields = [
    {
      label: "Status",
      name: "status",
      options: [
        "pending",
        "completed",
      ],
    },
    {
      label: "Priority",
      name: "priority",
      options: [
        "low",
        "medium",
        "high",
      ],
    },
  ]

  if (loading) {
    return (
      <p className="p-10">
        Loading...
      </p>
    )
  }

  if (error) {
    return (
      <p className="p-10 text-rose-500">
        Error: {error.message}
      </p>
    )
  }

  if (!data?.todo) {
    return (
      <p className="p-10 text-rose-500">
        Todo not found
      </p>
    )
  }

  if (isEditing) {
    return (
      <div className="p-10 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold mb-6">
          Edit Todo
        </h2>

        <form
          onSubmit={handleUpdate}
          className="space-y-4"
        >
          {inputFields.map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium mb-1">
                {field.label}
              </label>

              <input
                type={field.type}
                name={field.name}
                value={
                  editForm[
                  field.name as keyof typeof editForm
                  ] as string | number
                }
                onChange={
                  handleInputChange
                }
                className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>

            <textarea
              name="description"
              value={
                editForm.description
              }
              onChange={
                handleInputChange
              }
              className="w-full border border-gray-300 rounded-md p-2 h-32 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file =
                  e.target.files?.[0]

                if (file) {
                  setEditForm({
                    ...editForm,
                    image: file,
                  })

                  setImagePreview(
                    URL.createObjectURL(
                      file
                    )
                  )
                }
              }}
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />

            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg mt-3"
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Category
            </label>

            <select
              name="category"
              value={
                editForm.category
              }
              onChange={
                handleInputChange
              }
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">
                Select Category
              </option>

              {categoriesData?.categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={
                      category.id
                    }
                  >
                    {category.name}
                  </option>
                )
              )}
            </select>
          </div>

          {selectFields.map(
            (field) => (
              <div
                key={field.name}
              >
                <label className="block text-sm font-medium mb-1">
                  {field.label}
                </label>

                <select
                  name={field.name}
                  value={
                    editForm[
                    field.name as keyof typeof editForm
                    ] as string
                  }
                  onChange={
                    handleInputChange
                  }
                  className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">
                    Select{" "}
                    {field.label}
                  </option>

                  {field.options.map(
                    (option) => (
                      <option
                        key={
                          option
                        }
                        value={
                          option
                        }
                      >
                        {option}
                      </option>
                    )
                  )}
                </select>
              </div>
            )
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={
                updateLoading
              }
              className="cursor-pointer bg-teal-500 text-white px-6 py-2 rounded-md hover:bg-teal-600 disabled:opacity-50"
            >
              {updateLoading
                ? "Updating..."
                : "Update Todo"}
            </button>

            <button
              type="button"
              onClick={() =>
                setIsEditing(false)
              }
              className="cursor-pointer bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="p-10">
      <div className="mb-6">
        <button
          className="text-teal-500 hover:underline mb-4 inline-block cursor-pointer"
          onClick={() =>
            navigate({
              to: "/dashboard/todos",
            })
          }
        >
          ← Back to Todos
        </button>
      </div>

      <div className="bg-white shadow-md rounded-lg p-6 max-w-2xl">
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium text-gray-500">
              ID
            </label>

            <p className="text-gray-900 font-mono text-sm">
              {data.todo.id}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Title
            </label>

            <p className="text-xl font-semibold text-gray-900">
              {data.todo.title}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Description
            </label>

            <p className="text-gray-900">
              {
                data.todo
                  .description
              }
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Price
            </label>

            <p className="text-gray-900">
              ${data.todo.price}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Category
            </label>

            <p className="text-gray-900">
              {data.todo.category
                ?.name ||
                "No Category"}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Status
            </label>

            <p className="text-gray-900">
              {
                data.todo.status
              }
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Priority
            </label>

            <p className="text-gray-900">
              {
                data.todo
                  .priority
              }
            </p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-500">
              Image
            </label>

            <img
              src={`http://localhost:7200/${data.todo.image}`}
              alt={data.todo.title}
              className="w-full h-64 object-cover rounded-lg mt-2"
            />
          </div>
        </div>

        <div className="flex gap-4 mt-8 pt-6 border-t">
          <button
            onClick={handleAddToCart}
            className="bg-teal-500 px-6 py-2 text-white text-sm rounded-md hover:bg-teal-600 transition-colors cursor-pointer"
          >
            Add to Cart
          </button>

          <button
            onClick={handleEdit}
            className="bg-green-500 px-6 py-2 text-white text-sm rounded-md hover:bg-green-600 transition-colors cursor-pointer"
          >
            Edit Todo
          </button>

          <button
            onClick={handleDelete}
            disabled={deleteLoading}
            className="bg-rose-500 px-6 py-2 text-white text-sm rounded-md hover:bg-rose-600 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {deleteLoading
              ? "Deleting..."
              : "Delete Todo"}
          </button>
        </div>
      </div>
    </div>
  )
}