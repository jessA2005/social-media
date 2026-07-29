import { GraphQLString, GraphQLNonNull, GraphQLBoolean } from "graphql";
import { PostType } from "./post.types";
import postService from "../post.service";
import { Types } from "mongoose";
import { isAuthenticateGraphQL } from "../../graphql/graphql-auth";
import { isValidGQL } from "../../graphql/graphql-validation";
import { createPostSchema } from "../post.dto";

export const postMutation = {
  addPost: {
    type: PostType,
    args: {
      content: { type: new GraphQLNonNull(GraphQLString) },
    },
    resolve: async (_: any, args: any, context: any) => {
      isValidGQL(createPostSchema, args);
      const payload = isAuthenticateGraphQL(context.headers);
      
      const createPostDTO = { 
        content: args.content, 
        attachments: [],
        reactionsCount: 0,
        commentsCount: 0,
        sharesCount: 0
      };
      const userIdObj = new Types.ObjectId(payload.sub);
      return await postService.create(createPostDTO, userIdObj);
    },
  },
  updatePost: {
    type: PostType,
    args: {
      postId: { type: new GraphQLNonNull(GraphQLString) },
      content: { type: new GraphQLNonNull(GraphQLString) },
    },
    resolve: async (_: any, args: any, context: any) => {
      const payload = isAuthenticateGraphQL(context.headers);
      return await postService.update(args.postId, args.content, payload.sub);
    },
  },
  deletePost: {
    type: GraphQLBoolean,
    args: {
      postId: { type: new GraphQLNonNull(GraphQLString) },
    },
    resolve: async (_: any, args: any, context: any) => {
      const payload = isAuthenticateGraphQL(context.headers);
      return await postService.hardDelete(args.postId, payload.sub);
    },
  },
};
