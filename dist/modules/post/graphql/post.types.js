"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostType = void 0;
const graphql_1 = require("graphql");
const user_types_1 = require("../../user/graphql/user.types");
exports.PostType = new graphql_1.GraphQLObjectType({
    name: "Post",
    description: "Post item type",
    fields: () => ({
        // Resolve _id from DB to id in GraphQL
        _id: { type: graphql_1.GraphQLString, resolve: (parent) => parent._id },
        user: { type: user_types_1.UserType, resolve: (parent) => parent.userId },
        content: { type: graphql_1.GraphQLString },
        attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        reactionsCount: { type: graphql_1.GraphQLInt },
        commentsCount: { type: graphql_1.GraphQLInt },
        sharesCount: { type: graphql_1.GraphQLInt },
    }),
});
