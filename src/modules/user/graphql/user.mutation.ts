import { GraphQLString, GraphQLNonNull } from "graphql";
import { UserType } from "./user.types";
import userService from "../user.service";

export const userMutation = {
  createUser: {
    type: UserType,
    args: {
      userName: { type: new GraphQLNonNull(GraphQLString) },
      email: { type: new GraphQLNonNull(GraphQLString) },
      phoneNumber: { type: new GraphQLNonNull(GraphQLString) },
      password: { type: new GraphQLNonNull(GraphQLString) },
    },
    resolve: async (parent: any, args: any) => {
      return await userService.createUser(args);
    },
  },
};
