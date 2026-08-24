let isLogin = true;

function continueAsBuyer(){

  window.location.reload();

}


function continueAsSeller(){

  document
    .getElementById(
      "registerChoiceModal"
    )
    .classList.add(
      "hidden"
    );

  window.location.href =
    "createBusiness.html";

}

function saveSession(data){

  localStorage.setItem(
    "token",
    data.token
  );

  localStorage.setItem(
    "user",
    JSON.stringify(data.user)
  );

}

document
  .getElementById("toggleAuth")
  .addEventListener(

    "click",

    () => {

      isLogin = !isLogin;

      const title =
        document.getElementById(
          "authTitle"
        );

      const button =
        document.getElementById(
          "authButton"
        );

      const toggle =
        document.getElementById(
          "toggleAuth"
        );

      const username =
        document.getElementById(
          "authUsername"
        );



      if (isLogin) {

        title.innerText =
          "Iniciar sesión";

        button.innerText =
          "Ingresar";

        toggle.innerText =
          "¿Todavía no tenés cuenta? Registrate";

        username.classList.add(
          "hidden"
        );

      } else {

        title.innerText =
          "Crear cuenta";

        button.innerText =
          "Registrarse";

        toggle.innerText =
          "¿Ya tenés cuenta? Ingresá";

        username.classList.remove(
          "hidden"
        );

      }

    }

  );



document
  .getElementById("authButton")
  .addEventListener(

    "click",

    async () => {

      console.log("CLICK");

      const username =
        document.getElementById(
          "authUsername"
        ).value;

      const email =
        document.getElementById(
          "authEmail"
        ).value;

      const password =
        document.getElementById(
          "authPassword"
        ).value;

      const endpoint = isLogin
        ? "login"
        : "register";

      const body = isLogin

        ? {
            email,
            password
          }

        : {
            username,
            email,
            password
          };


      try {

        const response = await fetch(

          `${CONFIG.API_URL}/auth/${endpoint}`,

          {

            method: "POST",

            headers: {
              "Content-Type": "application/json"
            },

            body: JSON.stringify(body)

          }

        );

        const data =
          await response.json();



        if (!response.ok) {

          document.getElementById(
            "errorMessage"
          ).innerText = data.error;

          return;

        }



        if (!isLogin) {

          // Login automático

          const loginResponse =
            await fetch(

              `${CONFIG.API_URL}/auth/login`,

              {

                method:"POST",

                headers:{
                  "Content-Type":
                    "application/json"
                },

                body: JSON.stringify({

                  email,

                  password

                })

              }

            );

          const loginData =
            await loginResponse.json();

          if(!loginResponse.ok){

            document.getElementById(
              "errorMessage"
            ).innerText =
              loginData.error;

            return;

          }

          saveSession(loginData);

          closeAuthModal();

          document
            .getElementById(
              "registerChoiceModal"
            )
            .classList.remove(
              "hidden"
            );

          return;

        }


        saveSession(data);

        

        if (data.user.must_change_password) {

          localStorage.setItem(
            "mustChangePassword",
            "true"
          );

        }

        window.location.href = "index.html";

      } catch (error) {

        console.error("ERROR DEL FETCH:", error);

      }

    }

  );


