import { GraphQLObjectType, GraphQLSchema} from "graphql";
import Upload from "./scalars/upload";
import { userQueries } from "./queries/user";
import { authMutations } from "./mutations/auth";
import { userMutations } from "./mutations/user";
import { categoryQueries } from "./queries/category";
import { categoryMutations } from "./mutations/category";
import { todosQueries } from "./queries/todos";
import { todosMutations } from "./mutations/todos";

const RootQuery= new GraphQLObjectType({
    name: "Query",
    fields:{
      ...userQueries,
      ...categoryQueries,
      ...todosQueries,
    },
})

const Mutation=new GraphQLObjectType({
    name: "Mutation",
    fields:{
      ...authMutations,
      ...userMutations,
      ...categoryMutations,
      ...todosMutations,
    },
})

export const schema = new GraphQLSchema({
    query: RootQuery,
    mutation: Mutation,
    types:[Upload],
})


// import { GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql";
// import Upload from "./scalars/upload";

// const RootQuery = new GraphQLObjectType({
//   name: "Query",
//   fields: {
//     health: {
//       type: GraphQLString,
//       resolve: () => "API is running",
//     },
//   },
// });

// const Mutation = new GraphQLObjectType({
//   name: "Mutation",
//   fields: {
//     _empty: {
//       type: GraphQLString,
//       resolve: () => "Mutation placeholder",
//     },
//   },
// });

// export const schema = new GraphQLSchema({
//   query: RootQuery,
//   mutation: Mutation,
//   types: [Upload],
// });