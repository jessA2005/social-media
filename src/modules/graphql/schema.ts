import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userQuery } from "../user/graphql/user.query";
import { userMutation } from "../user/graphql/user.mutation";
import { postQuery } from "../post/graphql/post.query";
import { postMutation } from "../post/graphql/post.mutation";
import { commentQuery } from "../comment/graphql/comment.query";

const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  description: "The root query",
  fields: {
    ...userQuery,
    ...postQuery,
    ...commentQuery,
  },
});

const RootMutation = new GraphQLObjectType({
  name: "Mutation",
  description: "Root mutation for creating, updating, and deleting data",
  fields: {
    ...userMutation,
    ...postMutation,
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});
