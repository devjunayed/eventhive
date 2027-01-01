import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import AppError from "../../utils/AppError";

const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);


    sendResponse(res, {
        success: false,
        statusCode: err instanceof AppError ? err.statusCode : 500,
        message: err.message || "Internal Server Error"
    })
}

export default globalErrorHandler;