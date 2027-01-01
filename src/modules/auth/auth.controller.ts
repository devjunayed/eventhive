import type { NextFunction, Request, RequestHandler, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { authService } from "./auth.service";
import type { IUser } from "./auth.interface";

const register: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.registerUserIntoDB(req.body as IUser);

    sendResponse(res, {
      success: true,
      statusCode: 201,
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error: unknown) {
    next(error);
  }
};

export const authController = {
  register,
};
