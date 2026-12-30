import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.connection_string,
});

export const initDB = async () => {
  try {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(25)  CHECK (role IN ('attendee', 'organizer' )) DEFAULT 'attendee' NOT NULL,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
            `);

    await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category VARCHAR(25) NOT NULL,
                date TIMESTAMP NOT NULL,
                location TEXT NOT NULL,
                total_seats INT CHECK (total_seats > 0) NOT NULL,
                available_seats INT CHECK (available_seats >= 0 AND available_seats <= total_seats) NOT NULL,
                price  NUMERIC(10, 2) CHECK (price >= 0) NOT NULL,
                organizer_id INT REFERENCES users(id) NOT NULL,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
            
            `);
    await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
                id SERIAL PRIMARY KEY,
                event_id INT  REFERENCES events(id) ON DELETE CASCADE  NOT NULL,
                attendee_id INT  REFERENCES users(id)  NOT NULL,
                tickets_booked INT CHECK (tickets_booked > 0) NOT NULL,
                total_price  NUMERIC(12, 2) NOT NULL,
                status VARCHAR(25) CHECK (status IN ('confirmed', 'cancelled')) DEFAULT 'confirmed' NOT NULL,

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
            
            `);
    console.log("Database Connected!!");
  } catch (error) {
    console.log(error);
  }
};
