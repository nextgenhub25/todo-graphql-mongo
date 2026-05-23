import {
  GraphQLBoolean,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

import User from "../../models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userType } from "../types/user";
import { JWT_SECRET } from "../../config/env";

// const JWT_SECRET = process.env.JWT_SECRET as string;

/* ---------------- Register Response ---------------- */

const RegisterResponse = new GraphQLObjectType({
  name: "RegisterResponse",
  fields: () => ({
    success: { type: GraphQLBoolean },
    message: { type: GraphQLString },
    token: { type: GraphQLString },
  }),
});

/* ---------------- Auth Mutations ---------------- */

export const authMutations = {
  /* -------- Register -------- */
  register: {
    type: RegisterResponse,

    args: {
      name: { type: new GraphQLNonNull(GraphQLString) },
      email: { type: new GraphQLNonNull(GraphQLString) },
      password: { type: new GraphQLNonNull(GraphQLString) },
      role: {
        type: GraphQLString,
        defaultValue: "user",
      },
    },

    async resolve(_: any, args: any) {
      try {
        const { name, email, password, role } = args;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
          return {
            success: false,
            message: "Email already in use",
            token: null,
          };
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
          name,
          email,
          password: hashedPassword,
          role,
        });

        const token = jwt.sign(
          { userId: newUser._id, role: newUser.role },
          JWT_SECRET,
          { expiresIn: "7d" }
        );

        return {
          success: true,
          message: "User registered successfully",
          token,
        };
      } catch (error) {
        console.error("Register error:", error);

        return {
          success: false,
          message: "Error registering user",
          token: null,
        };
      }
    },
  },

  /* -------- Login -------- */
  login: {
    type: userType,

    args: {
      email: { type: new GraphQLNonNull(GraphQLString) },
      password: { type: new GraphQLNonNull(GraphQLString) },
    },

    async resolve(_: any, { email, password }: any) {
      try {
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
          throw new Error("Invalid credentials");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          throw new Error("Invalid credentials");
        }

        const token = jwt.sign(
          {
            userId: user._id,
            role: user.role,
          },
          JWT_SECRET,
          { expiresIn: "7d" }
        );

        return {
          id: user._id.toString(), // ✅ fix
          name: user.name,
          email: user.email,
          role: user.role,
          token,
        };
      } catch (error) {
        console.error("Login error:", error);
        throw new Error("Error logging in");
      }
    },
  },

  /* -------- Logout -------- */
  logout: {
    type: GraphQLBoolean,

    async resolve(_: any, __: any, context: any) {
      try {
        if (context?.res) {
          context.res.clearCookie("token");
        }

        return true;
      } catch (error) {
        console.error("Logout error:", error);
        return false;
      }
    },
  },
};

/* ---------------- Auth Middleware ---------------- */

// mutations/auth.js
export const requireAuth = (context: any) => {
  // Check if user exists in context
  if (!context?.user) {
    throw new Error("Not authenticated");
  }
  
  // Check for user ID (either _id or id)
  const userId = context.user._id || context.user.id;
  if (!userId) {
    throw new Error("Not authenticated - Invalid user data");
  }
  
  // Return user with consistent id field
  return {
    id: userId,
    _id: userId,
    role: context.user.role || 'user',
    ...context.user
  };
};