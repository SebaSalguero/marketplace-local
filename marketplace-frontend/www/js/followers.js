async function loadFollowers() {

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Iniciá sesión");
        window.location.href = "login.html";
        return;
    }

    try {

        const response = await fetch(
            `${CONFIG.API_URL}/business-followers/business/my`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            throw new Error("Error al cargar seguidores");
        }

        const followers = await response.json();

        renderFollowers(followers);

    } catch (error) {
        console.log(error);
        document.getElementById("followersContainer").innerHTML = `
            <div class="empty-state">
                <h2>Error cargando seguidores</h2>
                <p>Intentá nuevamente más tarde.</p>
            </div>
        `;
    }
}


function renderFollowers(followers) {

    const container = document.getElementById("followersContainer");

    if (!followers || followers.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h2>Todavía no tenés seguidores</h2>
                <p>Cuando alguien siga tu comercio aparecerá aquí.</p>
            </div>
        `;

        return;
    }

    container.innerHTML = "";

    followers.forEach(follower => {

        container.innerHTML += `
            <div class="follower-card">

                <div class="follower-avatar">
                    👤
                </div>

                <div class="follower-info">

                    <h3>${follower.username || "Usuario"}</h3>

                    <p>${follower.email || ""}</p>

                    <small>
                        Desde: ${new Date(follower.created_at).toLocaleDateString()}
                    </small>

                </div>

            </div>
        `;
    });

    document.getElementById("followersTotal").textContent = followers.length;
}

function goBack() {

    if (window.history.length > 1) {

        window.history.back();

    } else {

        window.location.href = "index.html";

    }

}

document.addEventListener("DOMContentLoaded", loadFollowers);