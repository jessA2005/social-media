"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userQuery = void 0;
const graphql_1 = require("graphql");
const user_types_1 = require("./user.types");
const user_service_1 = __importDefault(require("../user.service"));
exports.userQuery = {
    user: {
        type: user_types_1.UserType,
        args: { id: { type: graphql_1.GraphQLString } },
        resolve: async (parent, args) => {
            return await user_service_1.default.getUser(args.id);
        },
    },
    users: {
        type: new graphql_1.GraphQLList(user_types_1.UserType),
        resolve: async () => {
            return await user_service_1.default.getUsers();
        },
    },
};
