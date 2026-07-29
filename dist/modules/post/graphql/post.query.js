"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postQuery = void 0;
const graphql_1 = require("graphql");
const post_types_1 = require("./post.types");
const post_service_1 = __importDefault(require("../post.service"));
exports.postQuery = {
    post: {
        type: post_types_1.PostType,
        args: { id: { type: graphql_1.GraphQLString } },
        resolve: async (parent, args) => {
            return await post_service_1.default.getPost(args.id);
        },
    },
    posts: {
        type: new graphql_1.GraphQLList(post_types_1.PostType),
        resolve: async () => {
            return await post_service_1.default.getPosts();
        },
    },
};
