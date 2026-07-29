"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentQuery = void 0;
const graphql_1 = require("graphql");
const comment_types_1 = require("./comment.types");
const comment_service_1 = __importDefault(require("../comment.service"));
exports.commentQuery = {
    comment: {
        type: comment_types_1.CommentType,
        args: { id: { type: graphql_1.GraphQLString } },
        resolve: async (parent, args) => {
            return await comment_service_1.default.getComment(args.id);
        },
    },
};
