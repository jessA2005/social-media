import { AbstractRepository } from "../../abstract.repository";
import { Post } from "./post.model";
import { IPost } from "../../../common";
export class PostRepository extends AbstractRepository<IPost> {
  constructor() {
    super(Post);
  }
}
