import {
  // gql,
  useApolloClient,
  useQuery,
} from "@apollo/client";

import {
  createFileRoute,
  Link,
} from "@tanstack/react-router";

import { useCallback } from "react";
import { QUERY_ALL_CATEGORIES, QUERY_SINGLE_CATEGORY } from "../../../context/AuthContext";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type CategoriesResponse = {
  categories: Category[];
};

// type SingleCategoryResponse = {
//   category: Category;
// };



const prefetchCategory = async (
  client: any,
  categoryId: string
) => {
  try {
    await client.query({
      query: QUERY_SINGLE_CATEGORY,
      variables: { id: categoryId },
      fetchPolicy: "cache-first",
    });
  } catch (error) {
    console.error(
      `Failed to prefetch category ${categoryId}:`,
      error
    );
  }
};

export const Route = createFileRoute(
  "/dashboard/category/"
)({
  component: RouteComponent,

  staticData: {
    preload: true,
  },

  loader: async ({ context }) => {
    const client = (context as any).apolloClient;

    if (client) {
      console.log(
        "Dashboard category route preloaded"
      );
    }

    return {};
  },
});

function RouteComponent() {
  const client = useApolloClient();

  const {
    data,
    loading,
    error,
  } = useQuery<CategoriesResponse>(
    QUERY_ALL_CATEGORIES,
    {
      fetchPolicy: "cache-and-network",
      nextFetchPolicy: "cache-first",
    }
  );

  const handleMouseEnter = useCallback(
    (categoryId: string) => {
      prefetchCategory(client, categoryId);
    },
    [client]
  );

  if (loading && !data) {
    return (
      <div className="px-10 md:px-20">
        <h2 className="font-bold text-2xl mb-4">
          All Categories
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              className="rounded-md border border-gray-300 shadow-md p-4 animate-pulse"
              key={i}
            >
              <div className="h-6 bg-gray-200 rounded mb-4"></div>

              <div className="h-4 bg-gray-200 rounded mb-2"></div>

              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    console.log(error);

    return (
      <p className="text-red-500 text-center mt-10">
        Error Fetching Categories:{" "}
        {error.message}
      </p>
    );
  }

  return (
    <div className="px-10 md:px-20 py-10">
      <h2 className="font-bold text-2xl mb-6">
        All Categories

        <span className="text-sm text-gray-500 ml-2">
          ({data?.categories.length} total)
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data?.categories.map((cat) => (
          <div
            className="rounded-xl border border-gray-300 shadow-md hover:scale-105 transition-all ease-in-out cursor-pointer p-6"
            key={cat.id}
          >
            <div className="flex flex-col justify-center items-center gap-4">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {cat.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="font-bold text-center text-xl">
                {cat.name}
              </h2>

              <mark className="block px-2 py-1 rounded text-sm">
                {cat.slug}
              </mark>

              <Link
                to="/dashboard/category/$id"
                params={{ id: cat.id }}
                onMouseEnter={() =>
                  handleMouseEnter(cat.id)
                }
                onTouchStart={() =>
                  handleMouseEnter(cat.id)
                }
                preload="intent"
                className="px-3 py-2 w-full rounded-md text-white flex justify-center bg-teal-500 cursor-pointer hover:bg-teal-600 transition-colors"
              >
                View Details →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}