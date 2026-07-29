import { GraphQLString, GraphQLList } from "graphql";
import { PostType } from "./post.types";
import postService from "../post.service";

export const postQuery = {
  post: {
    type: PostType,
    args: { id: { type: GraphQLString } },
    resolve: async (parent: any, args: any) => {
      return await postService.getPost(args.id);
    },
  },
  posts: {
    type: new GraphQLList(PostType),
    resolve: async () => {
      return await postService.getPosts();
    },
  },
};
