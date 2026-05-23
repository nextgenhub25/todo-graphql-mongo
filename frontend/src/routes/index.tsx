import { useApolloClient, useQuery } from "@apollo/client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import {
  QUERY_ALL_TODOS,
  QUERY_SINGLE_TODOS,
} from "../context/AuthContext";
import useDebounce from "../../hooks/useDebounce";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  const client = useApolloClient();

  // SEARCH
  const [search, setSearch] = useState("");

  // FILTERS
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  // PAGINATION
  const [page, setPage] = useState(1);

  // DEBOUNCE
  const debouncedSearch = useDebounce(search, 500);

  // REMOVED: token check - now public access
  const {
    data,
    loading,
    error,
  } = useQuery(QUERY_ALL_TODOS, {
    variables: {
      page,
      limit: 6,
      search: debouncedSearch,
      status,
      priority,
    },
    // REMOVED: skip: !token
    fetchPolicy: "cache-and-network",
  });

  // PREFETCH - still works for public access
  const handleMouseEnter = useCallback(
    (id: string) => {
      client.query({
        query: QUERY_SINGLE_TODOS,
        variables: { id },
      });
    },
    [client]
  );

  if (loading && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading todos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="bg-red-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Unable to Load Todos</h2>
          <p className="text-red-600 bg-red-50 rounded-lg p-4 border border-red-200">
            {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const todos = data?.todos?.todos || [];
  const totalTodos = data?.todos?.totalTodos || 0;
  const totalPages = data?.todos?.totalPages || 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent mb-4">
            All Todos
          </h1>
          <p className="text-gray-600 text-lg">
            Discover and browse through all available todos
          </p>
          {totalTodos > 0 && (
            <div className="inline-block mt-2 px-4 py-2 bg-teal-100 rounded-full">
              <span className="text-teal-700 font-semibold">
                📊 Total Todos: {totalTodos}
              </span>
            </div>
          )}
        </div>

        {/* SEARCH + FILTERS */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-wrap gap-4">
            {/* SEARCH */}
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="🔍 Search todos by title or description..."
                className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition"
              />
            </div>

            {/* STATUS */}
            <div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="">📋 All Status</option>
                <option value="pending">⏳ Pending</option>
                <option value="completed">✅ Completed</option>
              </select>
            </div>

            {/* PRIORITY */}
            <div>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
              >
                <option value="">🎯 All Priority</option>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>

            {/* Reset Filters Button */}
            {(search || status || priority) && (
              <button
                onClick={() => {
                  setSearch("");
                  setStatus("");
                  setPriority("");
                  setPage(1);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* TODOS GRID */}
        {todos.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg shadow-md">
            <svg className="w-24 h-24 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No todos found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {todos.map((todo: any) => (
              <div
                key={todo.id}
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h2 className="font-bold text-xl text-gray-800 group-hover:text-teal-600 transition line-clamp-2">
                      {todo.title}
                    </h2>
                    {todo.priority && (
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        todo.priority === 'high' ? 'bg-red-100 text-red-700' :
                        todo.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {todo.priority}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {todo.description || "No description provided"}
                  </p>

                  <div className="flex flex-col gap-2 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Status:</span>
                      <span className={`text-sm font-semibold ${
                        todo.status === 'completed' ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {todo.status === 'completed' ? '✅ Completed' : '⏳ Pending'}
                      </span>
                    </div>

                    {todo.price && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Price:</span>
                        <span className="text-lg font-bold text-teal-600">
                          ${todo.price}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* <Link
                    to="/dashboard/todos/$id"
                    params={{ id: todo.id }}
                    onMouseEnter={() => handleMouseEnter(todo.id)}
                    className="block w-full bg-gradient-to-r from-teal-500 to-blue-500 text-white px-4 py-2 rounded-lg text-center hover:from-teal-600 hover:to-blue-600 transition-all transform hover:scale-105"
                  >
                    View Details →
                  </Link> */}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-12">
            <button
              disabled={page === 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="bg-white border border-gray-300 px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-2">
              <span className="text-gray-600">Page</span>
              <span className="font-semibold text-teal-600 bg-teal-50 px-3 py-1 rounded">
                {page}
              </span>
              <span className="text-gray-600">of {totalPages}</span>
            </div>

            <button
              disabled={page === totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="bg-teal-500 text-white px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-teal-600 transition"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}