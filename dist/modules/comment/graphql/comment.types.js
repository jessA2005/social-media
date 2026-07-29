"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentType = void 0;
const graphql_1 = require("graphql");
const user_types_1 = require("../../user/graphql/user.types");
const post_types_1 = require("../../post/graphql/post.types");
exports.CommentType = new graphql_1.GraphQLObjectType({
    name: "Comment",
    description: "Comment item type",
    fields: () => ({
        _id: { type: graphql_1.GraphQLString, resolve: (parent) => parent._id },
        user: { type: user_types_1.UserType, resolve: (parent) => parent.userId },
        post: { type: post_types_1.PostType, resolve: (parent) => parent.postId },
        parentComment: { type: exports.CommentType, resolve: (parent) => parent.parentId },
        content: { type: graphql_1.GraphQLString },
        attachment: { type: graphql_1.GraphQLString },
        mentions: { type: new graphql_1.GraphQLList(user_types_1.UserType) },
        reactionsCount: { type: graphql_1.GraphQLInt },
    }),
});
