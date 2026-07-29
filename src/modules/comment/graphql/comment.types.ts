import { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLList } from "graphql";
import { UserType } from "../../user/graphql/user.types";
import { PostType } from "../../post/graphql/post.types";

export const CommentType: GraphQLObjectType = new GraphQLObjectType({
  name: "Comment",
  description: "Comment item type",
  fields: () => ({
    _id: { type: GraphQLString, resolve: (parent) => parent._id },
    user: { type: UserType, resolve: (parent) => parent.userId },
    post: { type: PostType, resolve: (parent) => parent.postId },
    parentComment: { type: CommentType, resolve: (parent) => parent.parentId },
    content: { type: GraphQLString },
    attachment: { type: GraphQLString },
    mentions: { type: new GraphQLList(UserType) },
    reactionsCount: { type: GraphQLInt },
  }),
});
