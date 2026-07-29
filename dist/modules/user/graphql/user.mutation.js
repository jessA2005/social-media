"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userMutation = void 0;
const graphql_1 = require("graphql");
const user_types_1 = require("./user.types");
const user_service_1 = __importDefault(require("../user.service"));
exports.userMutation = {
    createUser: {
        type: user_types_1.UserType,
        args: {
            userName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            phoneNumber: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
            password: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        },
        resolve: async (parent, args) => {
            return await user_service_1.default.createUser(args);
        },
    },
};
