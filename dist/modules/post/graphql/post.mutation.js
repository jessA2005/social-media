"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postMutation = void 0;
const graphql_1 = require("graphql");
const post_types_1 = require("./post.types");
const post_service_1 = __importDefault(require("../post.service"));
const mongoose_1 = require("mongoose");
const graphql_auth_1 = require("../../graphql/graphql-auth");
const graphql_validation_1 = require("../../graphql/graphql-validation");
const post_dto_1 = require("../post.dto");
exports.postMutation = {
    addPost: {
        type: post_types_1.PostType,
        args: {
            content: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        },
        resolve: async (_, args, context) => {
            (0, graphql_validation_1.isValidGQL)(post_dto_1.createPostSchema, args);
            const payload = (0, graphql_auth_1.isAuthenticateGraphQL)(context.headers);
            const createPostDTO = {
                content: args.content,
                attachments: [],
                reactionsCount: 0,
                commentsCount: 0,
                sharesCount: 0
            };
            const userIdObj = new mongoose_1.Types.ObjectId(payload.sub);
            return await post_service_1.default.create(createPostDTO, userIdObj);
        },
    },
    updatePost: {
        type: post_types_1.PostType,
        args: {
            postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            content: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        },
        resolve: async (_, args, context) => {
            const payload = (0, graphql_auth_1.isAuthenticateGraphQL)(context.headers);
            return await post_service_1.default.update(args.postId, args.content, payload.sub);
        },
    },
    deletePost: {
        type: graphql_1.GraphQLBoolean,
        args: {
            postId: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        },
        resolve: async (_, args, context) => {
            const payload = (0, graphql_auth_1.isAuthenticateGraphQL)(context.headers);
            return await post_service_1.default.hardDelete(args.postId, payload.sub);
        },
    },
};
