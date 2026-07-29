import { GraphQLString, GraphQLList } from "graphql";
import { UserType } from "./user.types";
import userService from "../user.service";

export const userQuery = {
  user: {
    type: UserType,
    args: { id: { type: GraphQLString } },
    resolve: async (parent: any, args: any) => {
      return await userService.getUser(args.id);
    },
  },
  users: {
    type: new GraphQLList(UserType),
    resolve: async () => {
      return await userService.getUsers();
    },
  },
};
