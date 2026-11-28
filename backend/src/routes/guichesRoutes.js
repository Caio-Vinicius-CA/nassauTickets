const express = require('express');
const guichesController = require('../controllers/guichesController');
const { authMiddleware, gestorMiddleware } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, guichesController.listar);
router.post('/', authMiddleware, gestorMiddleware, guichesController.criar);
router.patch('/:id', authMiddleware, gestorMiddleware, guichesController.atualizar);

module.exports = router;
