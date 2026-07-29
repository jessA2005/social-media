import { GraphQLString } from "graphql";
import { CommentType } from "./comment.types";
import commentService from "../comment.service";

export const commentQuery = {
  comment: {
    type: CommentType,
    args: { id: { type: GraphQLString } },
    resolve: async (parent: any, args: any) => {
      return await commentService.getComment(args.id);
    },
  },
};
