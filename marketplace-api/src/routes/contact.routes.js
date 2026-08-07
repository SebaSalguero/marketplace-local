const express = require("express");
const router = express.Router();

const pool = require("../db/database");

/* Crear mensaje */

router.post("/", async (req, res) => {

  try {

    const {
      user_id,
      name,
      email,
      phone,
      subject,
      message
    } = req.body;

    const result = await pool.query(

      `
      INSERT INTO contact_messages
      (
        user_id,
        name,
        email,
        phone,
        subject,
        message
      )
      VALUES
      ($1,$2,$3,$4,$5,$6)
      RETURNING *
      `,

      [
        user_id,
        name,
        email,
        phone,
        subject,
        message
      ]

    );

    res.status(201).json(
      result.rows[0]
    );

  } catch(error){

    console.log(error);

    res.status(500).json({
      error:"Internal server error"
    });

  }

});

/* Listar mensajes */

router.get("/", async (req,res)=>{

  try{

    const result =
      await pool.query(

        `
        SELECT *
        FROM contact_messages

        ORDER BY
        created_at DESC
        `

      );

    res.json(result.rows);

  }catch(error){

    console.log(error);

    res.status(500).json({
      error:"Internal server error"
    });

  }

});

/* Marcar leído */

router.put("/:id/status", async (req,res)=>{

  try{

    const { id } = req.params;

    const { status } = req.body;

    const result =
      await pool.query(

        `
        UPDATE contact_messages

        SET status = $1

        WHERE id = $2

        RETURNING *
        `,

        [
          status,
          id
        ]

      );

    res.json(
      result.rows[0]
    );

  }catch(error){

    console.log(error);

    res.status(500).json({
      error:"Internal server error"
    });

  }

});

/* Eliminar mensaje */

router.delete("/:id", async (req,res)=>{

  try{

    const { id } = req.params;

    await pool.query(

      `
      DELETE FROM contact_messages
      WHERE id = $1
      `,

      [id]

    );

    res.json({
      success:true
    });

  }catch(error){

    console.log(error);

    res.status(500).json({
      error:"Internal server error"
    });

  }

});

module.exports = router;