const express = require("express");
const router = express.Router();

const pool =
  require("../db/database");

const authMiddleware =
  require("../middlewares/auth");

router.get(
  "/stats",
  authMiddleware,
  async(req,res)=>{

    try{

      if(
        req.user.role !==
        "admin"
      ){
        return res
          .status(403)
          .json({
            error:"Sin permisos"
          });
      }

      const users =
        await pool.query(
          "SELECT COUNT(*) FROM users"
        );

      const businesses =
        await pool.query(
          "SELECT COUNT(*) FROM businesses"
        );

      const products =
        await pool.query(
          "SELECT COUNT(*) FROM products"
        );

      const favorites =
        await pool.query(
          "SELECT COUNT(*) FROM favorites"
        );

      const followers =
        await pool.query(
          "SELECT COUNT(*) FROM business_followers"
        );

      res.json({

        users:
          users.rows[0].count,

        businesses:
          businesses.rows[0].count,

        products:
          products.rows[0].count,

        favorites:
          favorites.rows[0].count,

        followers:
          followers.rows[0].count

      });

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:"Error servidor"
      });

    }

  }
);

router.get(
  "/users",
  authMiddleware,
  async(req,res)=>{

    try{

      if(
        req.user.role !==
        "admin"
      ){
        return res
          .status(403)
          .json({
            error:"Sin permisos"
          });
      }

      const users =
        await pool.query(`

          SELECT
            id,
            username,
            name,
            lastname,
            email,
            phone,
            role,
            created_at
          FROM users
          ORDER BY id DESC

        `);

      res.json(
        users.rows
      );

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:"Error servidor"
      });

    }

  }
);

router.put(
  "/users/:id/reset-password",
  authMiddleware,
  async(req,res)=>{

    try{

      if(
        req.user.role !==
        "admin"
      ){
        return res
          .status(403)
          .json({
            error:"Sin permisos"
          });
      }

      const bcrypt =
        require(
          "bcryptjs"
        );

      const userId =
        req.params.id;

      const newPassword =
        "123456";

      const hashed =
        await bcrypt.hash(
          newPassword,
          10
        );

      await pool.query(

        `
        UPDATE users
        SET
            password=$1,
            must_change_password=true
        WHERE id=$2
        `,

        [
          hashed,
          userId
        ]

      );

      res.json({

        success:true,
        password:newPassword

      });

    }catch(error){

      console.log(error);

      res.status(500).json({
        error:"Error servidor"
      });

    }

  }
);

module.exports =
  router;