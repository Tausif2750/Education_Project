import express from 'express'
import { requireAuth, requireRole } from '../middleware/auth.js'
import {
  createPaymentRequest,
  listPayments,
  reviewPayment,
  submitUtr,
} from '../controllers/paymentController.js'

const router = express.Router()

router.get('/', requireAuth, listPayments)
router.post('/requests', requireAuth, requireRole('Student'), createPaymentRequest)
router.post('/:paymentId/submit-utr', requireAuth, requireRole('Student'), submitUtr)
router.post('/:paymentId/review', requireAuth, requireRole('Admin'), reviewPayment)

export default router
