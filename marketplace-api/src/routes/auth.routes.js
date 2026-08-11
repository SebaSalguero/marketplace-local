const express = require("express");

const router = express.Router();

const pool = require("../db/database");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const auth = require("../middlewares/auth");

const JWT_SECRET = process.env.JWT_SECRET;

router.post("/register", async (req, res) => {

  try {

    const {
      username,
      email,
      password
    } = req.body;

    const existingUser =
      await pool.query(

        `
        SELECT id
        FROM users
        WHERE
          username = $1
          OR email = $2
        `,

        [
          username,
          email
        ]

      );

    if(existingUser.rows.length){

      return res.status(409).json({

        error:
          "El nombre de usuario o el email ya están registrados."

      });

    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const result = await pool.query(

      `
        INSERT INTO users
        (
        name,
        username,
        email,
        password
        )
        VALUES
        ($1, $2, $3, $4)
        RETURNING id, username, email, role, must_change_password
      `,

        [
        username,
        username,
        email,
        hashedPassword
        ]

    );

    res.json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});


router.post("/login", async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;

    const result = await pool.query(

      `
      SELECT *
      FROM users
      WHERE email = $1
      `,

      [email]

    );

    const user = result.rows[0];

    if (!user) {

      return res.status(401).json({
        error: "Invalid credentials"
      });

    }

    const validPassword =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!validPassword) {

      return res.status(401).json({
        error: "Invalid credentials"
      });

    }

    const token = jwt.sign(

      {
        id: user.id,
        role: user.role
      },

      JWT_SECRET,

      {
        expiresIn: "7d"
      }

    );

    res.json({

      token,

      user:{
        id:user.id,
        username:user.username,
        email:user.email,
        role:user.role,

        must_change_password:
          user.must_change_password
      }

    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      error: "Internal server error"
    });

  }

});

router.put(
  "/profile",
  auth,
  async(req,res)=>{

    try{

      const userId =
        req.user.id;

      const{
        username,
        name,
        lastname,
        phone,
        email,
        password
      }=req.body;

      let query=`

        UPDATE users
        SET
          username=$1,
          name=$2,
          lastname=$3,
          phone=$4,
          email=$5

      `;

      const values=[

        username,
        name,
        lastname,
        phone,
        email

      ];

      const existingUser =
        await pool.query(

          `
          SELECT id
          FROM users
          WHERE
            (username = $1 OR email = $2)
            AND id <> $3
          `,

          [
            username,
            email,
            userId
          ]

        );

      if(existingUser.rows.length){

        return res.status(409).json({

          error:
            "El nombre de usuario o el email ya están registrados."

        });

      }

      if(password){

        const hashed =
          await bcrypt.hash(
            password,
            10
          );

        query += `

          ,
          password=$6,
          must_change_password=false
          WHERE id=$7
          RETURNING
            id,
            username,
            name,
            lastname,
            phone,
            email,
            role,
            must_change_password

        `;

        values.push(
          hashed,
          userId
        );

      }else{

        query += `

          ,
          must_change_password=false
          WHERE id=$6
          RETURNING
            id,
            username,
            name,
            lastname,
            phone,
            email,
            role,
            must_change_password

        `;

        values.push(
          userId
        );

      }

      const result =
        await pool.query(
          query,
          values
        );

      res.json(
        result.rows[0]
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

router.put(
  "/password",
  auth,
  async(req,res)=>{

    try{

      const userId =
        req.user.id;

      const { password } =
        req.body;

      if(!password){

        return res.status(400).json({
          error:"Contraseña requerida"
        });

      }

      const hashed =
        await bcrypt.hash(
          password,
          10
        );

      const result =
        await pool.query(

          `
          UPDATE users
          SET
            password=$1,
            must_change_password=false
          WHERE id=$2
          RETURNING
            id,
            username,
            email,
            role,
            must_change_password
          `,

          [
            hashed,
            userId
          ]
        );

      res.json(
        result.rows[0]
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


router.put(
  "/become-seller",
  auth,
  async(req,res)=>{

    try{

      const userId =
        req.user.id;


      const result =
        await pool.query(

          `
          UPDATE users
          SET role='seller'
          WHERE id=$1
          RETURNING
            id,
            username,
            email,
            role
          `,

          [
            userId
          ]

        );


      res.json(
        result.rows[0]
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