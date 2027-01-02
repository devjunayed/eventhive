export interface IUser {
  name: string;
  email: string;
  role?: "attendee" | "organizer";
  password: string;
}


export interface ILogInUser{
  email: string;
  password: string;
}