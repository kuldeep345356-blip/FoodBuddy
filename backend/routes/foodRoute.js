import express from 'express'
import { addFood, listFood, removeFood, updateFood } from '../controllers/foodController.js'
import { uploadMiddleware } from '../middleware/upload.js'

const foodRouter = express.Router();

foodRouter.post('/add',uploadMiddleware("image"),addFood)
foodRouter.get('/list',listFood)
foodRouter.put('/update',uploadMiddleware("image"),updateFood)
foodRouter.post('/remove', removeFood)

export default foodRouter;