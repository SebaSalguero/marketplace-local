const user =
  JSON.parse(
    localStorage.getItem("user")
  );

window.onload = () => {

  if(user){

    document.getElementById(
      "contactName"
    ).value =
      user.name || "";

    document.getElementById(
      "contactEmail"
    ).value =
      user.email || "";

    document.getElementById(
      "contactPhone"
    ).value =
      user.phone || "";
  }

};

async function sendContactMessage(){

  const payload = {

    user_id:
      user
        ? user.id
        : null,

    name:
      document.getElementById(
        "contactName"
      ).value,

    email:
      document.getElementById(
        "contactEmail"
      ).value,

    phone:
      document.getElementById(
        "contactPhone"
      ).value,

    subject:
      document.getElementById(
        "contactSubject"
      ).value,

    message:
      document.getElementById(
        "contactMessage"
      ).value

  };

  try{

    const res =
      await fetch(

        `${CONFIG.API_URL}/contact`,

        {
          method:"POST",

          headers:{
            "Content-Type":
            "application/json"
          },

          body: JSON.stringify(
            payload
          )
        }

      );

    if(res.ok){

        document.getElementById(
            "contactResult"
        ).innerText =
            "Mensaje enviado correctamente";

        document.getElementById(
            "contactSubject"
        ).value = "";

        document.getElementById(
            "contactMessage"
        ).value = "";

    }else{

        document.getElementById(
            "contactResult"
        ).innerText =
            "Error enviando mensaje";

        }

  }catch(error){

    console.log(error);

  }

}


