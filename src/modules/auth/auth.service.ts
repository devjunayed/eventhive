import config from "../../config";
import { pool } from "../../db";
import AppError from "../../utils/AppError";
import type { ILogInUser, IUser } from "./auth.interface";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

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
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE ($4, 'attendee')) RETURNING *
    `, 
    [name, email, hashedPassword, role ?? null],
  );

  delete result.rows[0].password;
  return result;
};



const loginUserFromDB = async (payload: ILogInUser) => {
  const {email, password} = payload;


   const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const isValid = emailRegex.test(email.trim());

  if (!isValid) {
    throw new AppError("invalid email or password", 400);
  }


  const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);

  if(user.rowCount === 0){
    throw new AppError("invalid email or password", 401)
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);


  if(!matchPassword){
    throw new AppError("invalid email or password", 401);
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role
  }

  const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: "1d"
  })


 return {token: accessToken, user: jwtPayload}


}

export const authService = {
  registerUserIntoDB,
  loginUserFromDB
};
