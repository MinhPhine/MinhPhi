var express = require("express");
var router = express.Router();
let { checkLogin } = require('../utils/authHandler');
let reservationController = require('../controllers/reservations');

router.get('/', checkLogin, reservationController.getAll);
router.get('/:id', checkLogin, reservationController.getOne);
router.post('/reserveACart', checkLogin, reservationController.reserveACart);
router.post('/reserveItems', checkLogin, reservationController.reserveItems);
router.post('/cancelReserve/:id', checkLogin, reservationController.cancelReserve);

module.exports = router;
