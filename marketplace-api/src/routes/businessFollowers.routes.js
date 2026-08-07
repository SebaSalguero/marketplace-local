const express =
  require("express");

const router =
  express.Router();

const pool =
  require("../db/database");

const auth =
  require("../middlewares/auth");

/* TOGGLE FOLLOW */

router.post(
  "/:businessId",
  auth,
  async(req,res)=>{

    try{

      const userId =
        req.user.id;

      const businessId =
        req.params.businessId;

      const existing =
        await pool.query(

          `
          SELECT *
          FROM business_followers
          WHERE user_id = $1
          AND business_id = $2
          `,

          [
            userId,
            businessId
          ]

        );

      if(
        existing.rows.length > 0
      ){

        await pool.query(

          `
          DELETE
          FROM business_followers
          WHERE user_id = $1
          AND business_id = $2
          `,

          [
            userId,
            businessId
          ]

        );

        return res.json({
          following:false
        });

      }

      await pool.query(

        `
        INSERT INTO
        business_followers
        (
          user_id,
          business_id
        )
        VALUES
        ($1,$2)
        `,

        [
          userId,
          businessId
        ]

      );

      res.json({
        following:true
      });

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

/* FOLLOWING LIST */

router.get(
  "/my/list",
  auth,
  async(req,res)=>{

    try{

      const result =
        await pool.query(

          `
          SELECT
            businesses.*
          FROM business_followers

          JOIN businesses
          ON businesses.id =
          business_followers.business_id

          WHERE
          business_followers.user_id=$1

          ORDER BY
          business_followers.created_at DESC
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

/* FOLLOW STATUS */

router.get(
  "/status/:businessId",
  auth,
  async(req,res)=>{

    try{

      const result =
        await pool.query(

          `
          SELECT *
          FROM business_followers
          WHERE user_id = $1
          AND business_id = $2
          `,

          [
            req.user.id,
            req.params.businessId
          ]

        );

      res.json({

        following:
          result.rows.length > 0

      });

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

/* FOLLOWING WITH PRODUCTS */

router.get(
  "/my/feed",
  auth,
  async(req,res)=>{

    try{

      const businesses =
        await pool.query(

          `
          SELECT
            businesses.*
          FROM business_followers

          JOIN businesses
          ON businesses.id =
          business_followers.business_id

          WHERE
          business_followers.user_id=$1

          ORDER BY
          business_followers.created_at DESC
          `,

          [req.user.id]

        );

      const result = [];

      for(
        const business
        of businesses.rows
      ){

        const products =
          await pool.query(

            `
            SELECT *
            FROM products
            WHERE business_id=$1
            ORDER BY id DESC
            LIMIT 10
            `,

            [business.id]

          );

        result.push({

          ...business,

          products:
            products.rows

        });

      }

      res.json(result);

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

/* MY FOLLOWING IDS */

router.get(
  "/my",
  auth,
  async(req,res)=>{

    try{

      const result =
        await pool.query(

          `
          SELECT
            business_id
          FROM business_followers
          WHERE user_id=$1
          `,

          [req.user.id]

        );

      const ids =
        result.rows.map(
          row =>
            row.business_id
        );

      res.json(ids);

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:
          "Internal server error"
      });

    }

  }
);

/* MY BUSINESS FOLLOWERS */

router.get(
  "/business/my",
  auth,
  async (req, res) => {

    try {

      // Buscar el comercio del usuario logueado
      const business = await pool.query(

        `
        SELECT id
        FROM businesses
        WHERE owner_id = $1
        LIMIT 1
        `,

        [req.user.id]

      );

      if (business.rows.length === 0) {

        return res.json([]);

      }

      const businessId = business.rows[0].id;

      // Buscar sus seguidores
      const followers = await pool.query(

        `
        SELECT

          users.id,
          users.username,
          users.email,
          business_followers.created_at

        FROM business_followers

        JOIN users
        ON users.id = business_followers.user_id

        WHERE business_followers.business_id = $1

        ORDER BY business_followers.created_at DESC
        `,

        [businessId]

      );

      res.json(followers.rows);

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);

/* FOLLOWERS OF MY BUSINESS */

router.get(
  "/business/:businessId/followers",
  async (req, res) => {

    try {

      const { businessId } = req.params;

      const result = await pool.query(
        `
        SELECT

          users.id,
          users.username,
          users.email,
          business_followers.created_at

        FROM business_followers

        JOIN users
        ON users.id = business_followers.user_id

        WHERE business_followers.business_id = $1

        ORDER BY business_followers.created_at DESC
        `,
        [businessId]
      );

      res.json(result.rows);

    } catch (error) {

      console.log(error);

      res.status(500).json({
        error: "Internal server error"
      });

    }

  }
);



module.exports =
  router;