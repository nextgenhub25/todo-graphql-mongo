import {
  GraphQLID,
  GraphQLList,
  GraphQLNonNull,
} from "graphql";

import { categoryType } from "../types/category";
import Category from "../../models/Category";

export const categoryQueries = {
  // GET ALL CATEGORIES
  categories: {
    type: new GraphQLList(categoryType),

    async resolve() {
      try {
        return await Category.find();
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },

  // GET SINGLE CATEGORY
  category: {
    type: categoryType,

    args: {
      id: { type: new GraphQLNonNull(GraphQLID) },
    },

    async resolve(_: any, { id }: any) {
      try {
        return await Category.findById(id);
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },
};