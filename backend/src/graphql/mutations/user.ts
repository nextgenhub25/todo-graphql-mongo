import { GraphQLID, GraphQLNonNull, GraphQLString } from "graphql";
import { userType } from "../types/user";
import { requireAuth } from "./auth";
import bcrypt from "bcryptjs";
import User from "../../models/User";

export const userMutations={
    updateUser:{
        type:userType,
        args:{
            id:{type:new GraphQLNonNull(GraphQLID)},
            name:{type:GraphQLString},
            email:{type:GraphQLString},
            password:{type:GraphQLString},
            role:{type:GraphQLString},
        },
        async resolve(_:any, args:any, context:any){
            requireAuth(context); // Only admins can update users

            const {id, name, email, password, role} = args;
            const updateData:any={};
            if(name) updateData.name=name;
            if(email) updateData.email=email;

            if(password) {
            const salt =await bcrypt.genSalt(10);
            updateData.password=await bcrypt.hash(password, salt);
            }
            if(role) updateData.role=role;
            return await User.findByIdAndUpdate(id, updateData, {new:true});    
        },
    },

 deleteUser: {
    type: GraphQLString,
    args: {
      id: { type: new GraphQLNonNull(GraphQLID) },
    },
   async resolve(_: any, { id }: any, context: any) {
  console.log("DELETE CONTEXT:", context);

  requireAuth(context);

  await User.findByIdAndDelete(id);

  return "User deleted successfully";
},
  },
};


    