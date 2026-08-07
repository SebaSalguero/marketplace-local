const express = require("express");

const router = express.Router();

const pool = require("../db/database");

const auth =
  require("../middlewares/auth");

/* TOGGLE FAVORITE */

router.post("/:productId", auth, async (req, res) => {

  try{

    const userId = req.user.id;

    const productId =
      req.params.productId;

    const existing =
      await pool.query(

        `
        SELECT *
        FROM favorites
        WHERE user_id = $1
        AND product_id = $2
        `,

        [userId, productId]

      );

    if(existing.rows.length > 0){

      await pool.query(

        `
        DELETE FROM favorites
        WHERE user_id = $1
        AND product_id = $2
        `,

        [userId, productId]

      );

      return res.json({
        favorited: false
      });

    }

    await pool.query(

      `
      INSERT INTO favorites
      (
        user_id,
        product_id
      )
      VALUES
      ($1, $2)
      `,

      [userId, productId]

    );

    res.json({
      favorited: true
    });

  }catch(error){

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

/* MY FAVORITES */

router.get(
  "/my/list",
  auth,
  async(req,res)=>{

    try{

      const result =
        await pool.query(

          `
          SELECT
            products.*,
            businesses.name
            AS business_name
          FROM favorites

          JOIN products
          ON products.id =
          favorites.product_id

          JOIN businesses
          ON businesses.id =
          products.business_id

          WHERE
          favorites.user_id=$1

          ORDER BY
          favorites.created_at DESC
          `,

          [req.user.id]

        );

      res.json(
        result.rows
      );

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
        "Internal server error"
      });

    }

  }
);

module.exports = router;