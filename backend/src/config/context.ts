import User from "../models/User";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./env";


// Your getContext function
export const getContext = async ({ req }: { req: any }) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("No valid auth header found");
      return { user: null };
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded: any = jwt.verify(token, JWT_SECRET);
    
    // Make sure to select the role field from database
    const user = await User.findById(decoded.userId).select("-password");
    
    // Ensure role is included
    if (user && !user.role) {
      user.role = 'user'; // Default role if not set
    }
    
    return { user };
  } catch (error) {
    console.error("AUTH ERROR DETAILS:", error);
    return { user: null };
  }
};