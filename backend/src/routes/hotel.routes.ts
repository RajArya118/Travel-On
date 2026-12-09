import { Router } from 'express';
import { getHotelBySlug, listHotels } from '../controllers/hotel.controller.js';

const router = Router();

router.get('/', listHotels);
router.get('/:slug', getHotelBySlug);

export default router;
