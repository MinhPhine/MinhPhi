let mongoose = require('mongoose');
let reservationModel = require('../schemas/reservations');
let cartModel = require('../schemas/carts');
let productModel = require('../schemas/products');
let inventoryModel = require('../schemas/inventories');

module.exports = {
    getAll: async function (req, res) {
        try {
            let reservations = await reservationModel.find({ user: req.userId });
            res.status(200).send(reservations);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    getOne: async function (req, res) {
        try {
            let reservation = await reservationModel.findOne({ _id: req.params.id, user: req.userId });
            if (!reservation) return res.status(404).send({ message: "Reservation not found" });
            res.status(200).send(reservation);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    },
    reserveACart: async function (req, res) {
        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            let cart = await cartModel.findOne({ user: req.userId }).session(session);
            if (!cart || cart.cartItems.length === 0) {
                throw new Error("Cart is empty");
            }
            
            let amount = 0;
            let items = [];
            for (let item of cart.cartItems) {
                let product = await productModel.findById(item.product).session(session);
                if (!product) throw new Error("Product not found: " + item.product);
                
                let inventory = await inventoryModel.findOne({ product: item.product }).session(session);
                if (!inventory) throw new Error("Inventory not found for product");
                
                if (inventory.stock - inventory.reserved < item.quantity) {
                    throw new Error("Not enough stock for product");
                }
                
                inventory.reserved += item.quantity;
                await inventory.save({ session });
                
                let subtotal = product.price * item.quantity;
                amount += subtotal;
                items.push({
                    product: item.product,
                    quantity: item.quantity,
                    title: product.title,
                    price: product.price,
                    subtotal: subtotal
                });
            }
            
            let expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 1);
            
            let newReservation = new reservationModel({
                user: req.userId,
                items: items,
                amount: amount,
                status: "actived",
                expiredIn: expirationDate
            });
            await newReservation.save({ session });
            
            cart.cartItems = [];
            await cart.save({ session });
            
            await session.commitTransaction();
            session.endSession();
            res.status(200).send(newReservation);
        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            res.status(400).send({ message: error.message });
        }
    },
    reserveItems: async function (req, res) {
        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            let list = req.body;
            if (!Array.isArray(list)) list = req.body.products || req.body.items;
            if (!Array.isArray(list) || list.length === 0) {
                throw new Error("List is empty or invalid format");
            }

            let amount = 0;
            let items = [];
            for (let item of list) {
                let product = await productModel.findById(item.product).session(session);
                if (!product) throw new Error("Product not found: " + item.product);
                
                let inventory = await inventoryModel.findOne({ product: item.product }).session(session);
                if (!inventory) throw new Error("Inventory not found for product");
                
                if (inventory.stock - inventory.reserved < item.quantity) {
                    throw new Error("Not enough stock for product");
                }
                
                inventory.reserved += item.quantity;
                await inventory.save({ session });
                
                let subtotal = product.price * item.quantity;
                amount += subtotal;
                items.push({
                    product: item.product,
                    quantity: item.quantity,
                    title: product.title,
                    price: product.price,
                    subtotal: subtotal
                });
            }
            
            let expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 1);
            
            let newReservation = new reservationModel({
                user: req.userId,
                items: items,
                amount: amount,
                status: "actived",
                expiredIn: expirationDate
            });
            await newReservation.save({ session });
            
            await session.commitTransaction();
            session.endSession();
            res.status(200).send(newReservation);
        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            res.status(400).send({ message: error.message });
        }
    },
    cancelReserve: async function (req, res) {
        try {
            let reservation = await reservationModel.findOne({ _id: req.params.id, user: req.userId });
            if (!reservation) return res.status(404).send({ message: "Reservation not found" });
            if (reservation.status !== "actived") {
                return res.status(400).send({ message: "Reservation cannot be cancelled in its current state" });
            }
            
            reservation.status = "cancelled";
            await reservation.save();
            
            for (let item of reservation.items) {
                let inventory = await inventoryModel.findOne({ product: item.product });
                if (inventory) {
                    inventory.reserved = Math.max(0, inventory.reserved - item.quantity);
                    await inventory.save();
                }
            }
            
            res.status(200).send(reservation);
        } catch (error) {
            res.status(500).send({ message: error.message });
        }
    }
}
