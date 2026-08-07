const express = require("express");
const router = express.Router();
const pool = require("../db/database");

router.get("/", async (req, res) => {

    try {

        const { rows } = await pool.query(`

            SELECT

                sp.id,
                sp.name,
                sp.description,
                sp.duration_days,
                sp.price,
                sp.currency,
                sp.featured,

                COALESCE(

                    json_agg(

                        json_build_object(

                            'code', sf.code,
                            'name', sf.name,
                            'description', sf.description,
                            'type', sf.value_type,
                            'value', pf.value

                        )

                        ORDER BY sf.id

                    )

                    FILTER (WHERE sf.id IS NOT NULL),

                    '[]'

                ) AS features

            FROM subscription_plans sp

            LEFT JOIN subscription_plan_features pf
                ON pf.plan_id = sp.id

            LEFT JOIN subscription_features sf
                ON sf.id = pf.feature_id

            WHERE sp.active = true

            GROUP BY sp.id

            ORDER BY sp.price

        `);


        res.json(rows);


    } catch (err) {


        console.error(err);


        res.status(500).json({

            message:
            "Error obteniendo los planes."

        });


    }

});

module.exports = router;