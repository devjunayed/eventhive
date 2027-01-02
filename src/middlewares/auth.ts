import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types";
import sendResponse from "../utils/sendResponse";
import jwt, { type JwtPayload } from "jsonwebtoken"
import config from "../config";
import { pool } from "../db";
import AppError from "../utils/AppError";

const auth = (...roles: Role[]) => {
    return async(req: Request, res: Response, next: NextFunction) => {
        try {
            const token = req.headers.authorization;

            if(!token){
                return sendResponse(res, {
                    success: false,
                    statusCode: 401,
                    message: "missing/invalid token"
                })
            }

            const actualToken = token.split(" ")[1];

            const decode = jwt.verify(actualToken as string, config.jwt_secret) as JwtPayload;

            console.log(decode)

            const user = await pool.query(

                `
                SELECT * FROM users WHERE email=$1
                `, [decode.email]
            )

            if(user.rowCount === 0){
                throw new AppError("missing/invalid token", 401)
            }

            if(roles.length && !roles.includes(user.rows[0].role)){
                throw new AppError("caller is not an organizer", 403);
            }

            req.user = decode;

            next();

        } catch (error) {
            next(error)
        }
    }
}

export default auth;