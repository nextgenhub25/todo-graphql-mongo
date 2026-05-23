import { createFileRoute, Link } from "@tanstack/react-router";

import {
  QUERY_ALL_TODOS,
  QUERY_SINGLE_TODOS,
} from "../../../context/AuthContext";

import {
  useApolloClient,
  useQuery,
} from "@apollo/client";

import {
  useCallback,
  useState,
} from "react";

import { useCartStore } from "../../../../lib/store";

import toast from "react-hot-toast";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Todos = {
  id: string;
  title: string;
  category: Category | null;
  description: string;
  price: number;
  image: string;
  status: string;
  priority: string;
  userId?: string;
};

type TodosResponse = {
  todos: {
    todos: Todos[];

    totalTodos: number;

    totalPages: number;

    currentPage: number;

    limit: number;
  };
};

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

const prefetchTodos = async (
  client: any,
  todosId: string
) => {
  const token =
    localStorage.getItem("token");

  if (!token) return;

  try {
    await client.query({
      query: QUERY_SINGLE_TODOS,

      variables: { id: todosId },

      fetchPolicy: "cache-first",

      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
  } catch (error) {
    console.error(
      `Failed to prefetch todos ${todosId}:`,
      error
    );
  }
};

export const Route = createFileRoute(
  "/dashboard/todos/"
)({
  component: RouteComponent,

  staticData: {
    preload: true,
  },

  loader: async ({ context }) => {
    const client = (context as any)
      .apolloClient;

    if (client) {
      console.log(
        "Dashboard todos route preloaded"
      );
    }

    return {};
  },
});

function RouteComponent() {
  const client = useApolloClient();

  const addToCart = useCartStore(
    (state: any) => state.addToCart
  );

  // LOAD MORE STATE
  const [limit, setLimit] =
    useState(6);

  const {
    data,
    loading,
    error,
  } = useQuery<TodosResponse>(
    QUERY_ALL_TODOS,
    {
      variables: {
        page: 1,
        limit,
      },

      fetchPolicy: "cache-and-network",

      nextFetchPolicy: "cache-first",
    }
  );

  const handleMouseEnter =
    useCallback(
      (id: string) => {
        const token =
          localStorage.getItem(
            "token"
          );

        if (!token) return;

        prefetchTodos(client, id);
      },
      [client]
    );

  const handleAddToCart = (
    todo: Todos
  ) => {
    const cartItem: CartItem = {
      id: todo.id,

      title: todo.title,

      description: todo.description,

      price: todo.price || 0,

      status: todo.status,

      priority: todo.priority,

      image: todo.image,

      userId: todo.userId || "",

      quantity: 1,

      category: todo.category
        ? {
            id: todo.category.id,

            name: todo.category.name,

            slug: todo.category.slug,
          }
        : null,
    };

    addToCart(cartItem);

    toast.success(
      `${todo.title} added to cart!`
    );
  };

  if (loading && !data) {
    return (
      <div className="px-10 md:px-20">
        <h2 className="font-bold text-2xl mb-4">
          All Todos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-md border border-gray-300 shadow-md p-4 animate-pulse"
            >
              <div className="h-6 bg-gray-200 rounded mb-4"></div>

              <div className="h-6 bg-gray-200 rounded mb-4"></div>

              <div className="h-6 bg-gray-200 rounded mb-4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-rose-500 text-center mt-10">
        Error Fetching Todos:
        {error.message}
      </p>
    );
  }

  return (
    <div className="px-10 md:px-20 py-10">

      <h2 className="font-bold text-2xl mb-6">
        All Todos

        <span className="text-sm text-gray-500 ml-6">
          (
          {
            data?.todos.totalTodos
          }{" "}
          total)
        </span>
      </h2>

      {/* TODOS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {data?.todos.todos.map(
          (todo) => (
            <div
              key={todo.id}
              className="rounded-xl border border-gray-300 shadow-md hover:scale-105 transition-all ease-in-out cursor-pointer p-6"
            >
              <div className="flex flex-col justify-center items-center gap-4">

                <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {todo.title
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <h2 className="font-bold text-center text-xl">
                  {todo.title}
                </h2>

                <p className="text-sm text-gray-500">
                  {todo.category
                    ?.name ||
                    "No Category"}
                </p>

                <p className="text-sm font-semibold text-teal-600">
                  Price: $
                  {todo.price || 0}
                </p>

                <div className="w-full mx-auto flex flex-col gap-2">

                  <Link
                    to="/dashboard/todos/$id"
                    params={{
                      id: todo.id,
                    }}
                    onMouseEnter={() =>
                      handleMouseEnter(
                        todo.id
                      )
                    }
                    onTouchStart={() =>
                      handleMouseEnter(
                        todo.id
                      )
                    }
                    preload="intent"
                    className="text-sm px-3 py-2 rounded-md text-white flex justify-center bg-teal-500 hover:bg-teal-600 transition-colors"
                  >
                    View Details →
                  </Link>

                  <button
                    onClick={() =>
                      handleAddToCart(
                        todo
                      )
                    }
                    className="text-sm bg-purple-500 px-3 py-2 rounded text-white hover:bg-purple-600 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* LOAD MORE / LESS */}
      <div className="flex justify-center gap-4 mt-10">

        <button
          disabled={limit <= 6}
          onClick={() =>
            setLimit(
              (prev) =>
                prev - 6
            )
          }
          className="bg-gray-200 px-4 py-2 rounded disabled:opacity-50"
        >
          Load Less
        </button>

        <button
          disabled={
            limit >=
            (data?.todos
              .totalTodos || 0)
          }
          onClick={() =>
            setLimit(
              (prev) =>
                prev + 6
            )
          }
          className="bg-teal-500 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          Load More
        </button>
      </div>
    </div>
  );
}