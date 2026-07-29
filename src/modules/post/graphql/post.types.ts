import { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLList } from "graphql";
import { UserType } from "../../user/graphql/user.types";

export const PostType = new GraphQLObjectType({
  name: "Post",
  description: "Post item type",
  fields: () => ({
    // Resolve _id from DB to id in GraphQL
    _id: { type: GraphQLString, resolve: (parent) => parent._id },
    user: { type: UserType, resolve: (parent) => parent.userId },
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    reactionsCount: { type: GraphQLInt },
    commentsCount: { type: GraphQLInt },
    sharesCount: { type: GraphQLInt },
  }),
});
