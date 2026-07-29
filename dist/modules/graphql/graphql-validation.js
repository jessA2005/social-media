"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidGQL = void 0;
const common_1 = require("../../common");
const isValidGQL = (schema, args) => {
    const result = schema.safeParse(args);
    if (!result.success) {
        const errorMessages = result.error.errors.map((e) => e.message).join(", ");
        throw new common_1.BadRequestException(errorMessages);
    }
};
exports.isValidGQL = isValidGQL;
