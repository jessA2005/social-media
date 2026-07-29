import { GraphQLObjectType, GraphQLString, GraphQLInt } from "graphql";

export const UserType = new GraphQLObjectType({
  name: "User",
  description: "User profile type",
  fields: () => ({
    // Resolve _id from DB to id in GraphQL
    _id: { type: GraphQLString, resolve: (parent) => parent._id },
    username: { type: GraphQLString, resolve: (parent) => parent.userName },
    email: { type: GraphQLString },
    phoneNumber: { type: GraphQLString },
    password: { type: GraphQLString },
    profilePic: { type: GraphQLString },
    role: { type: GraphQLInt },
    provider: { type: GraphQLInt },
    gender: { type: GraphQLInt },
  }),
});
