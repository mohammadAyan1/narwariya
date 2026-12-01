import { authorization } from "../middlewares/authorization.js";
import requiredAuth from "../middlewares/auth.js";
import express from "express";
import { deleteQuestion, getAllquestion, questionCreate, updateQuestion } from "../controllers/question.controllers.js";


const questionRoutes = express.Router()

questionRoutes.post("/", requiredAuth, authorization, questionCreate)
questionRoutes.get("/", requiredAuth, getAllquestion)
questionRoutes.put("/", requiredAuth, authorization, updateQuestion)
questionRoutes.delete("/", requiredAuth, authorization, deleteQuestion)

export default questionRoutes
