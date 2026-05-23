import {
  GraphQLBoolean,
  GraphQLID,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

import Category from "../../models/Category";
import { categoryType } from "../types/category";
import { requireAuth } from "./auth";

const CategoryResponse = new GraphQLObjectType({
  name: "CategoryResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    category: { type: categoryType },
  }),
});

export const categoryMutations = {
  // CREATE CATEGORY
  registerCategory: {
    type: CategoryResponse,

    args: {
      name: { type: new GraphQLNonNull(GraphQLString) },
      slug: { type: new GraphQLNonNull(GraphQLString) },
    },

  async resolve(_: any, args: any, context: any) {
  // console.log("MUTATION HIT");
  // console.log("ARGS:", args);
  // console.log("CONTEXT:", context);

  try  {
    requireAuth(context);
    // console.log("Received args:", args);

    const { name, slug } = args;

    const existingCategory = await Category.findOne({
      $or: [{ name }, { slug }],
    });

    if (existingCategory) {
      return {
        success: false,
        message: "Category already exists",
      };
    }

    const category = await Category.create({
      name,
      slug,
    });

    // console.log("CREATED CATEGORY:", category);

    return {
      success: true,
      message: "Category created successfully",
      category,
    };

  }  catch (error: any) {
    console.log("Full error details:", {
      message: error.message,
      stack: error.stack,
      originalError: error.originalError
    });
    
    // Return error instead of throwing for better client handling
    return {
      success: false,
      message: error.message,
      category: null
    };
  }
}},


  // UPDATE CATEGORY
  updateCategory: {
  type: categoryType,

  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: GraphQLString },
    slug: { type: GraphQLString },
  },

  async resolve(_: any, args: any, context: any) {
    try {
      requireAuth(context);

      const { id, name, slug } = args;

      const updateData: any = {};

      if (name) updateData.name = name;
      if (slug) updateData.slug = slug;

      const updatedCategory =
        await Category.findByIdAndUpdate(
          id,
          updateData,
          { new: true }
        );

      if (!updatedCategory) {
        throw new Error("Category not found");
      }

      return updatedCategory;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
},

  // DELETE CATEGORY
  deleteCategory: {
    type: GraphQLString,

    args: {
      id: { type: new GraphQLNonNull(GraphQLID) },
    },

    async resolve(_: any, { id }: any, context: any) {
      try {
        requireAuth(context);

        const deletedCategory = await Category.findByIdAndDelete(id);

        if (!deletedCategory) {
          return "Category not found";
        }

        return "Category deleted successfully";
      } catch (error: any) {
        throw new Error(error.message);
      }
    },
  },
};