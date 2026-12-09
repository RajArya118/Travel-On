import { Router } from 'express';
import { getTourBySlug, listTours } from '../controllers/tour.controller.js';

const router = Router();

router.get('/', listTours);
router.get('/:slug', getTourBySlug);

export default router;
