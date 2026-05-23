import {
  GraphQLList,
  GraphQLID,
  GraphQLNonNull,
} from "graphql";
import User from "../../models/User";
import { userType } from "../types/user";

export const userQueries = {
  // 🔹 Get all users
  users: {
    type: new GraphQLList(userType),
    async resolve() {
      return await User.find();
    },
  },

  // 🔹 Get single user
  user: {
    type: userType,
    args: {
      id: { type: new GraphQLNonNull(GraphQLID) },
    },
    async resolve(_: any, { id }: any) {
      return await User.findById(id);
    },
  },

  // 🔹 Logged-in user (profile)
 me: {
    type: userType,
    async resolve(_: any, __: any, context: any) {
      if (!context?.user) {
        throw new Error("Not authenticated");
      }
      
      // Fetch fresh user data including createdAt
      const user = await User.findById(context.user.id).select("-password");
      
      if (!user) {
        throw new Error("User not found");
      }
      
      return user;
    },
  },
};