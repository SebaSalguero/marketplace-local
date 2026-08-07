const express = require("express");
const router = express.Router();

const pool = require("../db/database");

const auth = require("../middlewares/auth");


// ============================
// OBTENER IMPULSOS DISPONIBLES
// ============================

router.get("/", async (req, res) => {

    try {

        const boosts = await pool.query(
            `
            SELECT *
            FROM business_boosts
            WHERE active = true
            ORDER BY price
            `
        );


        for (const boost of boosts.rows) {

            const features = await pool.query(

                `
                SELECT
                    id,
                    title,
                    description,
                    icon
                FROM business_boost_features
                WHERE boost_id = $1
                ORDER BY id
                `,

                [boost.id]

            );


            boost.features = features.rows;

        }


        res.json(boosts.rows);


    } catch(error) {

        console.log(error);

        res.status(500).json({
            error:"Internal server error"
        });

    }

});



// ============================
// COMPRAR IMPULSO
// ============================

router.post("/purchase", auth, async (req, res) => {

    try {

        const { boost_id } = req.body;


        // Buscar comercio

        const businessResult = await pool.query(

            `
            SELECT id
            FROM businesses
            WHERE owner_id = $1
            LIMIT 1
            `,

            [req.user.id]

        );


        if (businessResult.rows.length === 0) {

            return res.status(404).json({
                error:"No se encontró el comercio."
            });

        }


        const businessId =
            businessResult.rows[0].id;



        // Buscar impulso

        const boostResult = await pool.query(

            `
            SELECT *
            FROM business_boosts
            WHERE id = $1
            AND active = true
            `,

            [boost_id]

        );


        if (boostResult.rows.length === 0) {

            return res.status(404).json({
                error:"Impulso inexistente."
            });

        }


        const boost =
            boostResult.rows[0];



        // Crear compra pendiente

        const purchaseResult = await pool.query(

            `
            INSERT INTO business_boost_purchases
            (
                business_id,
                boost_id,
                status,
                amount,
                currency
            )

            VALUES
            (
                $1,
                $2,
                'pending',
                $3,
                $4
            )

            RETURNING *
            `,

            [
                businessId,
                boost.id,
                boost.price,
                boost.currency
            ]

        );


        res.status(201).json({

            purchase:
                purchaseResult.rows[0]

        });


    } catch(error) {

        console.log(error);

        res.status(500).json({
            error:"Internal server error"
        });

    }

});



module.exports = router;