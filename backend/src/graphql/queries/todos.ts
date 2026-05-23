import {
  GraphQLID,
  GraphQLNonNull,
  GraphQLInt,
  GraphQLString,
} from "graphql";

import {
  todosType,
  todosPaginationType,
} from "../types/todos";

import Todos from "../../models/Todos";

// REMOVED: import { requireAuth } from "../mutations/auth";

export const todosQueries = {
  todos: {
    type: todosPaginationType,

    args: {
      page: { type: GraphQLInt },
      limit: { type: GraphQLInt },
      search: { type: GraphQLString },
      status: { type: GraphQLString },
      priority: { type: GraphQLString },
    },

    async resolve(_: any, args: any, context: any) {
      try {
        // REMOVED: Authentication check - now public
        // const user = requireAuth(context);

        const {
          page = 1,
          limit = 6,
          search = "",
          status,
          priority,
        } = args;

        const skip = (page - 1) * limit;

        let query: any = {};

        // REMOVED: User filter - show all todos to everyone
        // if (user.role !== "admin") {
        //   query.userId = user.id || user._id;
        // }

        // SEARCH
        if (search) {
          query.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
          ];
        }

        // STATUS FILTER
        if (status) {
          query.status = status;
        }

        // PRIORITY FILTER
        if (priority) {
          query.priority = priority;
        }

        // TOTAL TODOS
        const totalTodos = await Todos.countDocuments(query);

        // TODOS
        const todos = await Todos.find(query)
          .populate("category", "name") // Only get category name
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 });

        return {
          todos,
          totalTodos,
          totalPages: Math.ceil(totalTodos / limit),
          currentPage: page,
          limit,
        };
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },

  // SINGLE TODO - Now public
  todo: {
    type: todosType,

    args: {
      id: {
        type: new GraphQLNonNull(GraphQLID),
      },
    },

    async resolve(_: any, { id }: any, context: any) {
      try {
        // REMOVED: Authentication check
        // const user = requireAuth(context);

        const todo = await Todos.findById(id)
          .populate("category", "name");

        if (!todo) {
          throw new Error("Todo not found");
        }

        // REMOVED: Authorization checks - now anyone can view any todo
        // if (user.role === "admin") {
        //   return todo;
        // }
        //
        // const todoUserId = todo.userId.toString();
        // const currentUserId = (user.id || user._id).toString();
        //
        // if (todoUserId !== currentUserId) {
        //   throw new Error("Unauthorized - You can only view your own todos");
        // }

        return todo;
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },
};