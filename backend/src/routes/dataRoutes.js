import express from 'express'
import { getData, saveData } from '../controllers/dataController.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)
router.get('/:key', getData)
router.put('/:key', saveData)

export default router
