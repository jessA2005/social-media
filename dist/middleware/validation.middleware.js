"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValid = void 0;
const common_1 = require("../common");
const isValid = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (result.success == false) {
            const errMessages = result.error.issues.map((issue) => ({
                path: issue.path[0],
                message: issue.message,
            }));
            throw new common_1.BadRequestException("validation error", errMessages);
        }
        next();
    };
};
exports.isValid = isValid;
