export interface IUser {
  name: string;
  email: string;
  role?: "attendee" | "organizer";
  password: string;
}
