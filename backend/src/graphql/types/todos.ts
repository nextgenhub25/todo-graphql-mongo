import {
  GraphQLFloat,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

import { categoryType } from "./category";

export const todosType = new GraphQLObjectType({
  name: "Todos",

  fields: () => ({
    id: { type: GraphQLID },

    title: { type: GraphQLString },

    category: { type: categoryType },

    description: { type: GraphQLString },

    price: { type: GraphQLFloat },

    image: { type: GraphQLString },

    status: { type: GraphQLString },

    priority: { type: GraphQLString },

    createdAt: { type: GraphQLString },

    updatedAt: { type: GraphQLString },
  }),
});


// ✅ NEW PAGINATION RESPONSE TYPE
export const todosPaginationType =
  new GraphQLObjectType({
    name: "TodosPaginationResponse",

    fields: () => ({
      todos: {
        type: new GraphQLList(todosType),
      },

      totalTodos: {
        type: GraphQLInt,
      },

      totalPages: {
        type: GraphQLInt,
      },

      currentPage: {
        type: GraphQLInt,
      },

      limit: {
        type: GraphQLInt,
      },
    }),
  });