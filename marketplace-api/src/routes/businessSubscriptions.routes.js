const express = require("express");
const router = express.Router();

const pool = require("../db/database");

const auth = require("../middlewares/auth");

const {
    getBusinessFeatures
} = require("../utils/subscriptionFeatures");

router.get("/", auth, async (req, res) => {

    try {


        const business = await pool.query(`
            SELECT
                b.id,
                b.plan_id,
                b.premium_status,
                b.premium_since,
                b.premium_until,
                sp.name,
                sp.price,
                sp.duration_days
            FROM businesses b
            LEFT JOIN subscription_plans sp
                ON sp.id = b.plan_id
            WHERE b.owner_id = $1
        `, [req.user.id]);



        if (business.rows.length === 0) {

            return res.status(404).json({
                message: "No se encontró el comercio."
            });

        }

        const features = await getBusinessFeatures(
            business.rows[0].id
        );


        const response = {

            ...business.rows[0],

            features

        };

        res.json(response);

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Error obteniendo la suscripción."
        });

    }

});

router.post("/", auth, async (req, res) => {

  try {

    const { plan_id } = req.body;

    // Buscar el comercio del usuario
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
        error: "No se encontró el comercio."
      });

    }


    const businessId = businessResult.rows[0].id;

    // Verificar que exista el plan
    const planResult = await pool.query(

      `
      SELECT *
      FROM subscription_plans
      WHERE id = $1
      AND active = true
      `,

      [plan_id]

    );

    if (planResult.rows.length === 0) {

      return res.status(404).json({
        error: "Plan inexistente."
      });

    }

    const plan = planResult.rows[0];

    // Verificar que no tenga una solicitud pendiente
    const pending = await pool.query(

      `
      SELECT id
      FROM business_subscriptions
      WHERE business_id = $1
      AND status = 'pending'
      LIMIT 1
      `,

      [businessId]

    );

    if (pending.rows.length > 0) {

      return res.status(400).json({
        error: "Ya existe una solicitud pendiente."
      });

    }

    const client = await pool.connect();

    try {

    await client.query("BEGIN");


    // Crear suscripción pendiente

    const subscriptionResult = await client.query(

        `
        INSERT INTO business_subscriptions
        (
        business_id,
        plan_id,
        status,
        started_at,
        expires_at
        )

        VALUES
        (
        $1,
        $2,
        'pending',
        NOW(),
        NOW() + ($3 * interval '1 day')
        )

        RETURNING *
        `,

        [
        businessId,
        plan.id,
        plan.duration_days
        ]

    );


    const subscription =
        subscriptionResult.rows[0];

    // Crear pago pendiente

    const paymentResult = await client.query(


        `
        INSERT INTO subscription_payments
        (
        subscription_id,
        amount,
        currency,
        status,
        provider
        )

        VALUES
        (
        $1,
        $2,
        $3,
        'pending',
        'mercado_pago'
        )

        RETURNING *
        `,

        [
        subscription.id,
        plan.price,
        plan.currency
        ]

    );


    await client.query("COMMIT");

    res.status(201).json({

        subscription,

        payment:
            paymentResult.rows[0]

    });



    } catch(error){


    await client.query("ROLLBACK");

    throw error;


    } finally {

    client.release();

    }


  } catch (error) {

    console.error("ERROR:", error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

module.exports = router;