"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserType = void 0;
const graphql_1 = require("graphql");
exports.UserType = new graphql_1.GraphQLObjectType({
    name: "User",
    description: "User profile type",
    fields: () => ({
        // Resolve _id from DB to id in GraphQL
        _id: { type: graphql_1.GraphQLString, resolve: (parent) => parent._id },
        username: { type: graphql_1.GraphQLString, resolve: (parent) => parent.userName },
        email: { type: graphql_1.GraphQLString },
        phoneNumber: { type: graphql_1.GraphQLString },
        password: { type: graphql_1.GraphQLString },
        profilePic: { type: graphql_1.GraphQLString },
        role: { type: graphql_1.GraphQLInt },
        provider: { type: graphql_1.GraphQLInt },
        gender: { type: graphql_1.GraphQLInt },
    }),
});
