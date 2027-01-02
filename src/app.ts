import type { Application, Request, Response } from "express";
import express from "express";
import { authRouter } from "./modules/auth/auth.route";
import globalErrorHandler from "./modules/middleware/globalErrorHandler";
import cors from 'cors'
import { eventRoute } from "./modules/event/event.route";

const app: Application = express();

app.use(cors({origin: "http://localhost:3000"}))
app.use(express.json())

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRoute);

app.get("/", (req: Request, res: Response) => {
    res.send({
        message: "Hello world"
    })
})

app.use(globalErrorHandler)
export default app;