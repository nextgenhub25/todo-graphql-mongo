import {
  GraphQLBoolean,
  GraphQLFloat,
  GraphQLID,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

import { todosType } from "../types/todos";
import { requireAuth } from "./auth";
import Todos from "../../models/Todos";
import { storeUpload } from "../../utils/storeUpload";
import GraphQLUpload from "graphql-upload/GraphQLUpload.mjs";

const TodosResponse = new GraphQLObjectType({
  name: "TodosResponse",

  fields: () => ({
    success: { type: GraphQLBoolean },

    message: { type: GraphQLString },

    todos: { type: todosType },
  }),
});

export const todosMutations = {
  // CREATE TODOS
createTodos: {
  type: TodosResponse,

  args: {
    title: {
      type: new GraphQLNonNull(
        GraphQLString
      ),
    },

    category: {
      type: new GraphQLNonNull(
        GraphQLID
      ),
    },

    description: {
      type: new GraphQLNonNull(
        GraphQLString
      ),
    },

    price: {
      type: new GraphQLNonNull(
        GraphQLFloat
      ),
    },

    image: {
      type: GraphQLUpload,
    },

    status: {
      type: GraphQLString,
    },

    priority: {
      type: GraphQLString,
    },
  },

  async resolve(
    _: any,
    args: any,
    context: any
  ) {
    try {
      const user =
        requireAuth(context)

      const {
        title,
        category,
        description,
        price,
        image,
        status,
        priority,
      } = args

      let imagePath = ""

      if (image) {
        imagePath =
          await storeUpload(image)
      }

      const todos =
        await Todos.create({
          title,
          category,
          description,
          price,

          image: imagePath,

          status:
            status || "pending",

          priority:
            priority || "medium",

          // ✅ IMPORTANT
          userId: user.id || user._id,
        })

      const populatedTodo =
        await Todos.findById(
          todos._id
        ).populate("category")

      return {
        success: true,

        message:
          "Todos created successfully",

        todos: populatedTodo,
      }
    } catch (error: any) {
      return {
        success: false,

        message:
          error.message ||
          "Something went wrong",
      }
    }
  },
},


  // UPDATE TODOS 
updateTodos: {
  type: TodosResponse,

  args: {
    id: {
      type: new GraphQLNonNull(
        GraphQLID
      ),
    },

    title: {
      type: GraphQLString,
    },

    category: {
      type: GraphQLID,
    },

    description: {
      type: GraphQLString,
    },

    price: {
      type: GraphQLFloat,
    },

    image: {
      type: GraphQLUpload,
    },

    status: {
      type: GraphQLString,
    },

    priority: {
      type: GraphQLString,
    },
  },

  async resolve(
    _: any,
    args: any,
    context: any
  ) {
    try {
      const user =
        requireAuth(context)

      const {
        id,
        title,
        category,
        description,
        price,
        image,
        status,
        priority,
      } = args

      const todo =
        await Todos.findById(id)

      if (!todo) {
        return {
          success: false,
          message:
            "Todos not found",
        }
      }

      // ✅ OWNER OR ADMIN CHECK
      if (
        todo.userId.toString() !==
          user.id &&
        user.role !== "admin"
      ) {
        throw new Error(
          "Unauthorized"
        )
      }

      const updateData: any = {}

      if (title)
        updateData.title = title

      if (category)
        updateData.category =
          category

      if (description)
        updateData.description =
          description

      if (price !== undefined) {
        updateData.price = price
      }

      if (status)
        updateData.status = status

      if (priority)
        updateData.priority =
          priority

      if (image) {
        const imagePath =
          await storeUpload(image)

        updateData.image =
          imagePath
      }

      const updatedTodos =
        await Todos.findByIdAndUpdate(
          id,
          updateData,
          { new: true }
        ).populate("category")

      return {
        success: true,

        message:
          "Todos updated successfully",

        todos: updatedTodos,
      }
    } catch (error: any) {
      return {
        success: false,

        message:
          error.message ||
          "Something went wrong",
      }
    }
  },
},

  // DELETE TODOS
  deleteTodos: {
    type: GraphQLString,

    args: {
      id: { type: new GraphQLNonNull(GraphQLID) },
    },

    async resolve(_: any, { id }: any, context: any) {
      try {
        requireAuth(context);

        const deletedTodos = await Todos.findByIdAndDelete(id);

        if (!deletedTodos) {
          return "Todos not found";
        }

        return "Todos deleted successfully";
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },
};