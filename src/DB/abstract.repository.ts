import { Model, ProjectionType, UpdateQuery, QueryOptions } from "mongoose";
import { IUser } from "../common";
import { User } from "./models/user/user.model";
import { QueryFilter } from "mongoose";
export abstract class AbstractRepository<T> {
  constructor(private _model: Model<T>) {}

  // get model() {
  //   return this.model;
  // }

  public async create(item: T) {
    const doc = new this._model(item);
    return doc.save();
  }
  public async getOne(
    filter: QueryFilter<T>,
    projection?: ProjectionType<T>,
    options?: QueryOptions,
  ) {
    return this._model.findOne(filter, projection, options);
  }
  public async getAll(
    filter: QueryFilter<T>,
    projection?: ProjectionType<T>,
    options?: QueryOptions,
  ) {
    return this._model.find(filter, projection, options);
  }
  public async updateOne(
    filter: QueryFilter<T>,
    update: UpdateQuery<T>,
    options: QueryOptions = {},
  ) {
    options.returnDocument = options.returnDocument || "after";
    return this._model.findOneAndUpdate(filter, update, options);
  }
  public async deleteOne(filter: QueryFilter<T>) {
    return this._model.deleteOne(filter);
  }
}
