const express = require("express");
const router = express.Router();

const pool = require("../db/database");
const auth = require("../middlewares/auth");

async function activateSubscription(subscriptionId){

    // Buscar la suscripción y el plan

    const result = await pool.query(`

        SELECT
            bs.business_id,
            bs.plan_id,
            sp.duration_days

        FROM business_subscriptions bs

        JOIN subscription_plans sp
            ON sp.id = bs.plan_id

        WHERE bs.id = $1

    `,
    [
        subscriptionId
    ]);


    if(result.rows.length === 0){

        throw new Error(
            "Suscripción inexistente"
        );

    }


    const subscription =
        result.rows[0];


    const expires =
        subscription.duration_days > 0
        ? `
            NOW() + 
            (${subscription.duration_days} * interval '1 day')
          `
        : "NULL";



    // Activar suscripción

    await pool.query(`

        UPDATE business_subscriptions

        SET

            status='active',

            started_at=NOW(),

            expires_at=${expires},

            updated_at=NOW()

        WHERE id=$1

    `,
    [
        subscriptionId
    ]);



    // Activar comercio

    await pool.query(`

        UPDATE businesses

        SET

            plan_id=$1,

            premium_status='active',

            premium_since=NOW(),

            premium_until=${expires}

        WHERE id=$2

    `,
    [

        subscription.plan_id,

        subscription.business_id

    ]);


}

router.post("/create", auth, async (req,res)=>{


    try{


        const {
            subscription_id
        } = req.body;



        if(!subscription_id){

            return res.status(400).json({

                error:"Falta subscription_id"

            });

        }



        // Buscar suscripción

        const subscription =
            await pool.query(`

                SELECT
                    bs.*,
                    sp.price,
                    sp.currency,
                    sp.name

                FROM business_subscriptions bs

                JOIN subscription_plans sp
                    ON sp.id = bs.plan_id

                WHERE bs.id = $1

            `,
            [
                subscription_id
            ]);



        if(subscription.rows.length===0){

            return res.status(404).json({

                error:"Suscripción inexistente"

            });

        }



        const plan =
            subscription.rows[0];



        // Crear pago pendiente


        const payment =
            await pool.query(`

                INSERT INTO subscription_payments
                (
                    subscription_id,
                    amount,
                    currency,
                    provider,
                    status
                )

                VALUES
                (
                    $1,
                    $2,
                    $3,
                    $4,
                    'pending'
                )

                RETURNING *

            `,
            [

                subscription_id,

                plan.price,

                plan.currency,

                "manual"

            ]);




        res.json({

            message:
                "Pago creado",

            payment:
                payment.rows[0]

        });



    }catch(error){


        console.log(error);


        res.status(500).json({

            error:"Error creando pago"

        });


    }


});

router.post("/confirm", auth, async(req,res)=>{

    try{

        const {
            payment_id
        } = req.body;


        const payment =
            await pool.query(`

                SELECT *
                FROM subscription_payments
                WHERE id = $1

            `,
            [
                payment_id
            ]);


        if(payment.rows.length === 0){

            return res.status(404).json({

                error:"Pago inexistente"

            });

        }


        const paymentData =
            payment.rows[0];



        await pool.query(`

            UPDATE subscription_payments

            SET
                status='paid',
                paid_at=NOW()

            WHERE id=$1

        `,
        [
            payment_id
        ]);



        await activateSubscription(
            paymentData.subscription_id
        );



        res.json({

            message:
                "Pago confirmado correctamente"

        });


    }catch(error){

        console.log(error);

        res.status(500).json({

            error:"Error confirmando pago"

        });

    }


});

module.exports = router;