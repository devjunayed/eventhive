import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { IUser } from "./auth.interface";
import bcrypt from "bcrypt"

const registerUserIntoDB = async (payload: IUser) => {
  const { name, email, role, password } = payload;

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const isValid = emailRegex.test(email.trim());

  if (!isValid) {
    throw new AppError("Invalid email", 400);
  }

  const user = await pool.query(
    `
        SELECT * FROM users WHERE email=$1
    `,
    [email],
  );

  if (user.rowCount) {
    throw new AppError("Email already registered", 409);
  }



  const hashedPassword =await bcrypt.hash(password, 12);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE ($4, 'attendee')) RETURNING name, email, role
    `, 
    [name, email, hashedPassword, role ?? null],
  );

  return result;
};

export const authService = {
  registerUserIntoDB,
};
