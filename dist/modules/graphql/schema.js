"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schema = void 0;
const graphql_1 = require("graphql");
const user_query_1 = require("../user/graphql/user.query");
const user_mutation_1 = require("../user/graphql/user.mutation");
const post_query_1 = require("../post/graphql/post.query");
const post_mutation_1 = require("../post/graphql/post.mutation");
const comment_query_1 = require("../comment/graphql/comment.query");
const RootQuery = new graphql_1.GraphQLObjectType({
    name: "RootQueryType",
    description: "The root query",
    fields: {
        ...user_query_1.userQuery,
        ...post_query_1.postQuery,
        ...comment_query_1.commentQuery,
    },
});
const RootMutation = new graphql_1.GraphQLObjectType({
    name: "Mutation",
    description: "Root mutation for creating, updating, and deleting data",
    fields: {
        ...user_mutation_1.userMutation,
        ...post_mutation_1.postMutation,
    },
});
exports.schema = new graphql_1.GraphQLSchema({
    query: RootQuery,
    mutation: RootMutation,
});
